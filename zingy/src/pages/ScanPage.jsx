import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Button from '../components/Button'
import QRDisplay from '../components/QRDisplay'
import PageWrapper from '../components/PageWrapper'
import { createSession, saveSessionToStorage, MOCK_ITEMS } from '../utils/sessionStore'

const SCAN_STAGES = ['idle', 'uploading', 'parsing', 'done']

export default function ScanPage() {
  const navigate = useNavigate()
  const [stage, setStage] = useState('idle')
  const [hostName, setHostName] = useState('')
  const [sessionId, setSessionId] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [previewFile, setPreviewFile] = useState(null)

  const handleFile = (file) => {
    if (!file) return
    setPreviewFile(URL.createObjectURL(file))
    simulateParse()
  }

  const simulateParse = () => {
    setStage('uploading')
    setTimeout(() => setStage('parsing'), 1200)
    setTimeout(() => {
      const name = hostName.trim() || 'Host'
      const id = createSession(name)
      saveSessionToStorage(id)
      setSessionId(id)
      setStage('done')
    }, 2800)
  }

  const joinUrl = sessionId
    ? `${window.location.origin}/join/${sessionId}`
    : ''

  return (
    <PageWrapper>
      <div className="max-w-md mx-auto px-6 py-8">
        {/* Header */}
        <motion.div
          className="flex items-center gap-3 mb-8"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <button
            onClick={() => navigate('/')}
            className="w-10 h-10 bg-white rounded-xl flex items-center justify-center card-shadow text-gray-600 hover:text-primary transition-colors"
          >
            ←
          </button>
          <div>
            <h2 className="font-display font-800 text-2xl text-gray-800">Scan Receipt</h2>
            <p className="text-sm text-gray-400">Upload your bill to get started</p>
          </div>
        </motion.div>

        {/* Host name */}
        <AnimatePresence>
          {stage === 'idle' && (
            <motion.div
              className="mb-5"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <label className="block font-display font-600 text-gray-700 mb-2 text-sm">Your name (optional)</label>
              <input
                type="text"
                placeholder="e.g. Priya"
                value={hostName}
                onChange={e => setHostName(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border-2 border-gray-100 bg-white font-body focus:outline-none focus:border-primary transition-colors text-gray-800 placeholder-gray-300"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upload area */}
        <AnimatePresence mode="wait">
          {stage === 'idle' && (
            <motion.div
              key="upload"
              className={`
                relative rounded-3xl border-3 border-dashed transition-all duration-200 overflow-hidden
                ${dragOver ? 'border-primary bg-orange-50' : 'border-gray-200 bg-white'}
              `}
              style={{ borderWidth: '3px' }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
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
              <div className="flex flex-col items-center gap-3 py-12 px-6 text-center">
                <motion.div
                  animate={{ y: dragOver ? -6 : 0 }}
                  className="text-5xl"
                >
                  {dragOver ? '⬆️' : '📋'}
                </motion.div>
                <div>
                  <p className="font-display font-700 text-gray-700 text-lg">
                    {dragOver ? 'Drop it!' : 'Upload Receipt'}
                  </p>
                  <p className="text-gray-400 text-sm mt-1">
                    Drag & drop or tap to browse
                  </p>
                </div>
                <div className="flex gap-2 flex-wrap justify-center">
                  {['JPG', 'PNG', 'PDF'].map(f => (
                    <span key={f} className="text-xs bg-orange-50 text-primary px-2.5 py-1 rounded-lg font-display font-600">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {(stage === 'uploading' || stage === 'parsing') && (
            <motion.div
              key="parsing"
              className="rounded-3xl bg-white card-shadow overflow-hidden"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Preview */}
              {previewFile && (
                <div className="relative h-40 overflow-hidden">
                  <img src={previewFile} alt="receipt" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent" />
                </div>
              )}

              <div className="p-8 flex flex-col items-center gap-4">
                {/* Spinner */}
                <motion.div
                  className="w-16 h-16 rounded-full border-4 border-orange-100 border-t-primary"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                />

                <div className="text-center">
                  <p className="font-display font-700 text-gray-800 text-lg">
                    {stage === 'uploading' ? 'Uploading...' : '🤖 Parsing receipt...'}
                  </p>
                  <p className="text-gray-400 text-sm mt-1">
                    {stage === 'uploading' ? 'Just a moment' : 'Identifying items & prices'}
                  </p>
                </div>

                {/* Progress dots */}
                <div className="flex gap-2 mt-2">
                  {[0, 1, 2].map(i => (
                    <motion.div
                      key={i}
                      className="w-2.5 h-2.5 bg-primary rounded-full"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {stage === 'done' && (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-4"
            >
              {/* Parsed Items */}
              <div className="bg-white rounded-3xl p-5 card-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-700 text-gray-800">Parsed Items</h3>
                  <span className="bg-secondary/10 text-secondary text-xs font-display font-600 px-2.5 py-1 rounded-lg">
                    ✓ {MOCK_ITEMS.length} items found
                  </span>
                </div>
                <div className="space-y-2">
                  {MOCK_ITEMS.map((item, i) => (
                    <motion.div
                      key={item.id}
                      className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.07 }}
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
                      ₹{MOCK_ITEMS.reduce((s, i) => s + i.price, 0)}
                    </span>
                  </div>
                </div>
              </div>

              {/* QR Code */}
              <QRDisplay sessionId={sessionId} joinUrl={joinUrl} />

              {/* View Results */}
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

        {/* Demo button */}
        {stage === 'idle' && (
          <motion.div
            className="mt-4 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <button
              onClick={() => simulateParse()}
              className="text-sm text-primary/70 underline underline-offset-2 font-body hover:text-primary transition-colors"
            >
              Skip upload — use demo receipt
            </button>
          </motion.div>
        )}
      </div>
    </PageWrapper>
  )
}
