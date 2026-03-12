import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import AnimatedHero from '../components/AnimatedHero'
import Button from '../components/Button'
import PageWrapper from '../components/PageWrapper'
import { useState } from 'react'

const steps = [
  { icon: '📸', label: 'Scan' },
  { icon: '→', label: null },
  { icon: '🔗', label: 'Share' },
  { icon: '→', label: null },
  { icon: '💸', label: 'Settle' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const [joinCode, setJoinCode] = useState('')
  const [showJoin, setShowJoin] = useState(false)

  const handleJoin = () => {
    if (joinCode.trim().length > 0) {
      navigate(`/join/${joinCode.trim().toUpperCase()}`)
    }
  }

  return (
    <PageWrapper>
      <div className="max-w-md mx-auto px-6 py-12 flex flex-col items-center min-h-screen">

        {/* Top badge */}
        <motion.div
          className="bg-white/70 backdrop-blur rounded-full px-4 py-1.5 text-sm font-body text-gray-500 border border-orange-100 mb-10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          ⚡ The efficient bill splitting app
        </motion.div>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 150, damping: 18, delay: 0.15 }}
        >
          <AnimatedHero />
        </motion.div>

        {/* Title */}
        <motion.div
          className="text-center mt-8 mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <h1 className="font-display font-800 text-7xl text-gradient leading-none tracking-tight">
            Zingy
          </h1>
          <p className="font-body text-gray-500 text-lg mt-2">
            the bill splitting app
          </p>
        </motion.div>

        {/* Steps */}
        <motion.div
          className="flex items-center gap-2 mt-6 mb-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {steps.map((step, i) =>
            step.label ? (
              <div key={i} className="flex flex-col items-center gap-1">
                <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center text-xl card-shadow">
                  {step.icon}
                </div>
                <span className="text-xs font-display font-600 text-gray-500">{step.label}</span>
              </div>
            ) : (
              <div key={i} className="text-primary font-display font-800 text-xl pb-4">
                →
              </div>
            )
          )}
        </motion.div>

        {/* Buttons */}
        <motion.div
          className="w-full flex flex-col gap-3"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, type: 'spring', stiffness: 200, damping: 20 }}
        >
          <Button
            onClick={() => navigate('/scan')}
            variant="primary"
            size="lg"
            className="w-full font-display font-700 text-lg"
          >
            📸 Scan Bill
          </Button>

          {!showJoin ? (
            <Button
              onClick={() => setShowJoin(true)}
              variant="secondary"
              size="lg"
              className="w-full font-display font-700 text-lg"
            >
              🔗 Join Session
            </Button>
          ) : (
            <motion.div
              className="flex gap-2"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.2 }}
            >
              <input
                autoFocus
                type="text"
                placeholder="Enter session code..."
                value={joinCode}
                onChange={e => setJoinCode(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleJoin()}
                maxLength={6}
                className="flex-1 px-4 py-3 rounded-2xl border-2 border-primary/30 bg-white font-display font-600 text-lg uppercase tracking-widest text-center focus:outline-none focus:border-primary transition-colors"
              />
              <Button onClick={handleJoin} variant="primary" size="md" disabled={!joinCode.trim()}>
                Go →
              </Button>
            </motion.div>
          )}
        </motion.div>

        {/* Footer */}
        <motion.p
          className="mt-auto pt-10 text-xs text-gray-400 font-body text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          No accounts. No hassle. Just split. ✨
        </motion.p>
      </div>
    </PageWrapper>
  )
}
