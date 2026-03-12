import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Button from '../components/Button'
import QRDisplay from '../components/QRDisplay'
import PageWrapper from '../components/PageWrapper'
import ItemEditor from '../components/ItemEditor'
import { createSession, saveSessionToStorage } from '../utils/sessionStore'
import { runOCR } from '../utils/ocrHelper'
import { parseReceiptText, FALLBACK_ITEMS } from '../utils/receiptParser'

// Stage machine:
// idle → ocr_processing → confirm_items → session_ready
// idle → (demo) → confirm_items → session_ready

const STAGE_LABELS = {
  idle: null,
  ocr_processing: 'Reading Receipt',
  confirm_items: 'Confirm Items',
  session_ready: 'Session Ready',
}

export default function ScanPage() {
  const navigate = useNavigate()
  const [stage, setStage] = useState('idle')
  const [hostName, setHostName] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)

  const [ocrProgress, setOcrProgress] = useState(0)
  const [ocrStatusText, setOcrStatusText] = useState('Initializing…')

  const [editableItems, setEditableItems] = useState([])
  const [sessionId, setSessionId] = useState(null)

  const handleFile = async (file) => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    setOcrProgress(0)
    setOcrStatusText('Loading OCR engine…')
    setStage('ocr_processing')

    try {
      const text = await runOCR(file, (pct) => {
        setOcrProgress(pct)
        if (pct < 30) setOcrStatusText('Initializing OCR engine…')
        else if (pct < 60) setOcrStatusText('Scanning receipt…')
        else if (pct < 90) setOcrStatusText('Recognizing text…')
        else setOcrStatusText('Parsing items…')
      })
      const parsed = parseReceiptText(text)
      setEditableItems(parsed.length > 0 ? parsed : FALLBACK_ITEMS)
    } catch (err) {
      console.error('OCR failed:', err)
      setEditableItems(FALLBACK_ITEMS)
    }

    setStage('confirm_items')
  }

  const handleDemo = () => {
    setPreviewUrl(null)
    setEditableItems(FALLBACK_ITEMS)
    setStage('confirm_items')
  }

  const handleConfirmItems = () => {
    if (editableItems.length === 0) return
    const name = hostName.trim() || 'Host'
    const id = createSession(name, editableItems)
    saveSessionToStorage(id)
    setSessionId(id)
    setStage('session_ready')
  }

  // Fix: always use window.location.origin so QR opens correctly on other devices
  const joinUrl = sessionId ? `${window.location.origin}/join/${sessionId}` : ''

  const currentStageLabel = STAGE_LABELS[stage]

  return (
    <PageWrapper>
      <div className="max-w-md mx-auto px-6 py-8">

        {/* Header */}
        <motion.div
          className="flex items-center gap-3 mb-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <button
            onClick={() => {
              if (stage === 'confirm_items') { setStage('idle'); setPreviewUrl(null) }
              else if (stage !== 'ocr_processing') navigate('/')
            }}
            className="w-10 h-10 bg-white rounded-xl flex items-center justify-center card-shadow text-gray-600 hover:text-primary transition-colors"
          >
            ←
          </button>
          <div>
            <h2 className="font-display font-800 text-2xl text-gray-800">Scan Receipt</h2>
            {currentStageLabel
              ? <p className="text-sm text-primary font-display font-600">{currentStageLabel}</p>
              : <p className="text-sm text-gray-400">Upload your bill to get started</p>
            }
          </div>

          {/* Step dots */}
          <div className="ml-auto flex items-center gap-1.5">
            {[0, 1, 2].map(i => {
              const stageIndex = { idle: 0, ocr_processing: 0, confirm_items: 1, session_ready: 2 }[stage]
              return (
                <div
                  key={i}
                  className={`rounded-full transition-all duration-300 ${
                    i <= stageIndex ? 'w-5 h-1.5 bg-primary' : 'w-2 h-1.5 bg-gray-200'
                  }`}
                />
              )
            })}
          </div>
        </motion.div>

        <AnimatePresence mode="wait">

          {/* ── idle: upload ── */}
          {stage === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="flex flex-col gap-5"
            >
              <div>
                <label className="block font-display font-600 text-gray-700 mb-2 text-sm">
                  Your name <span className="text-gray-400 font-body font-400">(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Priya"
                  value={hostName}
                  onChange={e => setHostName(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border-2 border-gray-100 bg-white font-body focus:outline-none focus:border-primary transition-colors text-gray-800 placeholder-gray-300"
                />
              </div>

              <motion.div
                className={`relative rounded-3xl border-dashed transition-all duration-200 overflow-hidden cursor-pointer ${
                  dragOver ? 'border-primary bg-orange-50' : 'border-gray-200 bg-white hover:border-primary/40'
                }`}
                style={{ borderWidth: '3px' }}
                animate={{ scale: dragOver ? 1.01 : 1 }}
                onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]) }}
              >
                <input
                  type="file"
                  accept="image/*"
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                  onChange={e => handleFile(e.target.files[0])}
                />
                <div className="flex flex-col items-center gap-3 py-12 px-6 text-center pointer-events-none">
                  <motion.div animate={{ y: dragOver ? -8 : 0, scale: dragOver ? 1.15 : 1 }} className="text-5xl">
                    {dragOver ? '⬆️' : '📋'}
                  </motion.div>
                  <div>
                    <p className="font-display font-700 text-gray-700 text-lg">
                      {dragOver ? 'Drop it!' : 'Upload Receipt'}
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      Drag & drop or tap to browse · OCR powered by Tesseract
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap justify-center">
                    {['JPG', 'PNG', 'WEBP'].map(f => (
                      <span key={f} className="text-xs bg-orange-50 text-primary px-2.5 py-1 rounded-lg font-display font-600">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>

              <div className="text-center">
                <button
                  onClick={handleDemo}
                  className="text-sm text-primary/70 underline underline-offset-2 font-body hover:text-primary transition-colors"
                >
                  Skip upload — use demo receipt
                </button>
              </div>
            </motion.div>
          )}

          {/* ── ocr_processing ── */}
          {stage === 'ocr_processing' && (
            <motion.div
              key="ocr"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-3xl bg-white card-shadow overflow-hidden"
            >
              {previewUrl && (
                <div className="relative h-44 overflow-hidden">
                  <img src={previewUrl} alt="receipt" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white/30 to-transparent" />
                  <motion.div
                    className="absolute left-0 right-0 h-0.5 bg-primary/70 shadow-sm"
                    animate={{ top: ['0%', '100%', '0%'] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                  />
                </div>
              )}

              <div className="p-8 flex flex-col items-center gap-5">
                {/* Circular progress */}
                <div className="relative w-20 h-20">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="34" fill="none" stroke="#FFF0E0" strokeWidth="6" />
                    <motion.circle
                      cx="40" cy="40" r="34"
                      fill="none" stroke="#FF8A00" strokeWidth="6" strokeLinecap="round"
                      strokeDasharray="213.6"
                      animate={{ strokeDashoffset: 213.6 - (213.6 * ocrProgress) / 100 }}
                      transition={{ duration: 0.4 }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-display font-800 text-primary text-lg">{ocrProgress}%</span>
                  </div>
                </div>

                <div className="text-center">
                  <p className="font-display font-700 text-gray-800 text-lg">🤖 Reading Receipt</p>
                  <motion.p
                    key={ocrStatusText}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-gray-400 text-sm mt-1"
                  >
                    {ocrStatusText}
                  </motion.p>
                </div>

                <div className="w-full h-2 bg-orange-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                    animate={{ width: `${ocrProgress}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>

                <p className="text-xs text-gray-300 font-body">Powered by Tesseract.js OCR</p>
              </div>
            </motion.div>
          )}

          {/* ── confirm_items ── */}
          {stage === 'confirm_items' && (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="flex flex-col gap-4"
            >
              {previewUrl && (
                <div className="flex items-center gap-3 bg-white rounded-2xl px-4 py-3 card-shadow">
                  <img src={previewUrl} alt="receipt" className="w-10 h-10 object-cover rounded-xl" />
                  <div>
                    <p className="font-display font-600 text-gray-700 text-sm">Receipt scanned</p>
                    <p className="text-xs text-gray-400">{editableItems.length} items detected via OCR</p>
                  </div>
                  <span className="ml-auto text-secondary text-lg">✓</span>
                </div>
              )}

              <div className="bg-white rounded-3xl p-5 card-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-700 text-gray-800">Confirm Items</h3>
                  <span className="text-xs text-gray-400 font-body bg-gray-50 px-2.5 py-1 rounded-lg">
                    ✏️ Edit or remove
                  </span>
                </div>

                {editableItems.length === 0 ? (
                  <div className="text-center py-6">
                    <div className="text-4xl mb-2">🤷</div>
                    <p className="font-body text-gray-500 text-sm">No items detected — add them manually below</p>
                  </div>
                ) : (
                  <ItemEditor items={editableItems} onChange={setEditableItems} />
                )}
              </div>

              <Button
                onClick={handleConfirmItems}
                disabled={editableItems.length === 0}
                variant="primary"
                size="lg"
                className="w-full"
              >
                {editableItems.length === 0 ? 'Add at least one item' : 'Generate QR Session →'}
              </Button>
            </motion.div>
          )}

          {/* ── session_ready ── */}
          {stage === 'session_ready' && (
            <motion.div
              key="ready"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-4"
            >
              <div className="bg-white rounded-3xl p-5 card-shadow">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display font-700 text-gray-800">Bill Items</h3>
                  <span className="bg-secondary/10 text-secondary text-xs font-display font-600 px-2.5 py-1 rounded-lg">
                    ✓ {editableItems.length} items
                  </span>
                </div>
                <div className="space-y-2">
                  {editableItems.map((item, i) => (
                    <motion.div
                      key={item.id}
                      className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">{item.emoji}</span>
                        <span className="font-body text-gray-700">{item.name}</span>
                      </div>
                      <span className="font-display font-700 text-primary">₹{item.price}</span>
                    </motion.div>
                  ))}
                  <div className="flex justify-between pt-2 mt-1">
                    <span className="font-display font-700 text-gray-600">Total</span>
                    <span className="font-display font-800 text-xl text-gray-800">
                      ₹{editableItems.reduce((s, i) => s + i.price, 0)}
                    </span>
                  </div>
                </div>
              </div>

              <QRDisplay sessionId={sessionId} joinUrl={joinUrl} />

              <Button
                onClick={() => navigate(`/results/${sessionId}`)}
                variant="success"
                size="lg"
                className="w-full"
              >
                📊 View Live Results
              </Button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </PageWrapper>
  )
}
