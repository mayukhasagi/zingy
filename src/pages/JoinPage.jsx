import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import FoodItemCard from '../components/FoodItemCard'
import Button from '../components/Button'
import PageWrapper from '../components/PageWrapper'
import {
  getSession,
  loadSessionFromStorage,
  updateStoredParticipant,
  MOCK_ITEMS
} from '../utils/sessionStore'

export default function JoinPage() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const [step, setStep] = useState('name') // 'name' | 'select' | 'done'
  const [userName, setUserName] = useState('')
  const [selected, setSelected] = useState([])
  const [session, setSession] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Try to load session (from storage for cross-tab support)
    let s = getSession(sessionId)
    if (!s) {
      loadSessionFromStorage(sessionId)
      s = getSession(sessionId)
    }
    if (s) {
      setSession(s)
    } else {
      // Use mock items even if session not found (demo mode)
      setSession({ id: sessionId, items: MOCK_ITEMS })
    }
  }, [sessionId])

  const handleNameSubmit = () => {
    if (!userName.trim()) return
    setStep('select')
  }

  const toggleItem = (itemId) => {
    setSelected(prev =>
      prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]
    )
  }

  const handleConfirm = () => {
    updateStoredParticipant(sessionId, userName, selected)
    setStep('done')
  }

  const items = session?.items || MOCK_ITEMS
  const selectedItems = items.filter(i => selected.includes(i.id))
  const myTotal = selectedItems.reduce((sum, i) => sum + i.price, 0)

  return (
    <PageWrapper>
      <div className="max-w-md mx-auto px-6 py-8">

        {/* Header */}
        <motion.div
          className="flex items-center gap-3 mb-8"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          {step !== 'done' && (
            <button
              onClick={() => step === 'select' ? setStep('name') : navigate('/')}
              className="w-10 h-10 bg-white rounded-xl flex items-center justify-center card-shadow text-gray-600 hover:text-primary transition-colors"
            >
              ←
            </button>
          )}
          <div>
            <h2 className="font-display font-800 text-2xl text-gray-800">
              {step === 'name' ? 'Join Session' : step === 'select' ? `Hi, ${userName}! 👋` : '🎉 All Set!'}
            </h2>
            <p className="text-sm text-gray-400">
              Session <span className="font-display font-700 text-primary">{sessionId}</span>
            </p>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* Step 1: Enter name */}
          {step === 'name' && (
            <motion.div
              key="name"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col gap-4"
            >
              <div className="bg-white rounded-3xl p-6 card-shadow">
                <div className="text-center mb-6">
                  <div className="text-5xl mb-3">👤</div>
                  <h3 className="font-display font-700 text-gray-800 text-xl">What's your name?</h3>
                  <p className="text-gray-400 text-sm mt-1">So your friends know who paid what</p>
                </div>
                <input
                  autoFocus
                  type="text"
                  placeholder="Your name..."
                  value={userName}
                  onChange={e => setUserName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && userName.trim() && handleNameSubmit()}
                  className="w-full px-4 py-3.5 rounded-2xl border-2 border-gray-100 bg-orange-50/50 font-body text-lg text-center focus:outline-none focus:border-primary transition-colors text-gray-800 placeholder-gray-300"
                />
              </div>
              <Button
                onClick={handleNameSubmit}
                disabled={!userName.trim()}
                variant="primary"
                size="lg"
                className="w-full"
              >
                Continue →
              </Button>
            </motion.div>
          )}

          {/* Step 2: Select items */}
          {step === 'select' && (
            <motion.div
              key="select"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col gap-4"
            >
              <div className="bg-white/60 rounded-2xl px-4 py-3 flex items-center gap-2 border border-orange-100">
                <span className="text-lg">👇</span>
                <p className="font-body text-gray-600 text-sm">
                  Tap the items <strong>you ate</strong>
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {items.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <FoodItemCard
                      item={item}
                      selected={selected.includes(item.id)}
                      onToggle={toggleItem}
                    />
                  </motion.div>
                ))}
              </div>

              {/* Running total */}
              <AnimatePresence>
                {selected.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl px-5 py-4 border border-primary/20"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-gray-500 font-body">{selected.length} item{selected.length !== 1 ? 's' : ''} selected</p>
                        <p className="font-display font-800 text-2xl text-primary">₹{myTotal}</p>
                      </div>
                      <div className="flex gap-1 flex-wrap justify-end max-w-32">
                        {selectedItems.map(i => (
                          <span key={i.id} className="text-xl">{i.emoji}</span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <Button
                onClick={handleConfirm}
                disabled={selected.length === 0}
                variant="primary"
                size="lg"
                className="w-full"
              >
                {selected.length === 0 ? 'Select at least one item' : `Confirm — I owe ₹${myTotal}`}
              </Button>
            </motion.div>
          )}

          {/* Step 3: Done */}
          {step === 'done' && (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-5 text-center"
            >
              <motion.div
                className="text-8xl"
                animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.2, 1] }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                🎉
              </motion.div>

              <div>
                <h3 className="font-display font-800 text-3xl text-gray-800">You're in!</h3>
                <p className="text-gray-500 mt-2 font-body">
                  Your selections have been saved
                </p>
              </div>

              {/* Summary card */}
              <div className="w-full bg-white rounded-3xl p-5 card-shadow text-left">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-display font-700 text-gray-700">{userName}'s tab</span>
                  <span className="font-display font-800 text-2xl text-primary">₹{myTotal}</span>
                </div>
                <div className="space-y-2">
                  {selectedItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span>{item.emoji}</span>
                        <span className="text-gray-600 font-body">{item.name}</span>
                      </div>
                      <span className="font-display font-600 text-gray-600">₹{item.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 w-full">
                <Button
                  onClick={() => navigate(`/results/${sessionId}`)}
                  variant="success"
                  size="lg"
                  className="w-full"
                >
                  📊 See Full Split
                </Button>
                <Button
                  onClick={() => navigate('/')}
                  variant="ghost"
                  size="md"
                  className="w-full"
                >
                  Back to Home
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  )
}
