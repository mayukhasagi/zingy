import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import Button from '../components/Button'
import PageWrapper from '../components/PageWrapper'
import { getSession, loadSessionFromStorage, MOCK_ITEMS } from '../utils/sessionStore'

const COLORS = ['#FF8A00', '#FF4D4D', '#34D399', '#818CF8', '#F472B6', '#FBBF24']

export default function ResultsPage() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const [session, setSession] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    loadSessionFromStorage(sessionId)
    const s = getSession(sessionId)
    setSession(s)
  }, [sessionId, refreshKey])

  const handleRefresh = () => {
    loadSessionFromStorage(sessionId)
    setRefreshKey(k => k + 1)
  }

  const items = session?.items || MOCK_ITEMS
  const participants = session?.participants || {}
  const grandTotal = items.reduce((s, i) => s + i.price, 0)
  const participantList = Object.entries(participants)

  // Compute per-user totals
  const results = participantList.map(([name, itemIds], idx) => {
    const myItems = items.filter(i => itemIds.includes(i.id))
    const total = myItems.reduce((s, i) => s + i.price, 0)
    return { name, items: myItems, total, color: COLORS[idx % COLORS.length] }
  })

  // Unaccounted items
  const claimedIds = new Set(participantList.flatMap(([, ids]) => ids))
  const unclaimed = items.filter(i => !claimedIds.has(i.id))

  return (
    <PageWrapper>
      <div className="max-w-md mx-auto px-6 py-8">

        {/* Header */}
        <motion.div
          className="flex items-center justify-between mb-8"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="w-10 h-10 bg-white rounded-xl flex items-center justify-center card-shadow text-gray-600 hover:text-primary transition-colors"
            >
              ←
            </button>
            <div>
              <h2 className="font-display font-800 text-2xl text-gray-800">The Split 💸</h2>
              <p className="text-sm text-gray-400">Session {sessionId}</p>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            className="w-10 h-10 bg-white rounded-xl flex items-center justify-center card-shadow text-gray-600 hover:text-primary transition-colors text-lg"
            title="Refresh"
          >
            ↻
          </button>
        </motion.div>

        {/* Grand total banner */}
        <motion.div
          className="bg-gradient-to-r from-primary to-accent rounded-3xl p-5 mb-5 text-white"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <p className="font-body text-white/70 text-sm mb-1">Total Bill</p>
          <p className="font-display font-800 text-4xl">₹{grandTotal}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-white/70 text-sm">{participantList.length} people</span>
            <span className="text-white/50">•</span>
            <span className="text-white/70 text-sm">{items.length} items</span>
          </div>
        </motion.div>

        {/* Per-person results */}
        {results.length > 0 ? (
          <div className="flex flex-col gap-3 mb-5">
            <h3 className="font-display font-700 text-gray-700 text-sm uppercase tracking-wider px-1">
              Who owes what
            </h3>
            {results.map((r, i) => (
              <motion.div
                key={r.name}
                className="bg-white rounded-3xl p-5 card-shadow"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.08 }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-display font-800 text-lg"
                      style={{ backgroundColor: r.color }}
                    >
                      {r.name[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-display font-700 text-gray-800">{r.name}</p>
                      <p className="text-xs text-gray-400">{r.items.length} item{r.items.length !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className="font-display font-800 text-2xl"
                      style={{ color: r.color }}
                    >
                      ₹{r.total}
                    </p>
                    <p className="text-xs text-gray-400">
                      {grandTotal > 0 ? Math.round((r.total / grandTotal) * 100) : 0}% of bill
                    </p>
                  </div>
                </div>

                {/* Item breakdown */}
                <div className="bg-gray-50 rounded-2xl px-4 py-2 flex flex-wrap gap-2">
                  {r.items.map(item => (
                    <span
                      key={item.id}
                      className="flex items-center gap-1 text-sm text-gray-600 font-body"
                    >
                      {item.emoji} {item.name}
                    </span>
                  ))}
                </div>

                {/* Progress bar */}
                <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: r.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${grandTotal > 0 ? (r.total / grandTotal) * 100 : 0}%` }}
                    transition={{ delay: 0.3 + i * 0.1, duration: 0.6, ease: 'easeOut' }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            className="bg-white rounded-3xl p-8 card-shadow text-center mb-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="text-5xl mb-3">⏳</div>
            <h3 className="font-display font-700 text-gray-800 text-lg">Waiting for friends</h3>
            <p className="text-gray-400 text-sm mt-1">
              Share the session code so people can join and select their items
            </p>
            <div className="mt-4 bg-orange-50 rounded-2xl px-5 py-3 inline-block">
              <p className="font-display font-800 text-primary text-2xl tracking-widest">{sessionId}</p>
            </div>
          </motion.div>
        )}

        {/* Unclaimed items */}
        {unclaimed.length > 0 && (
          <motion.div
            className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-4 mb-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">⚠️</span>
              <p className="font-display font-700 text-amber-800 text-sm">Unclaimed items</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {unclaimed.map(item => (
                <span
                  key={item.id}
                  className="flex items-center gap-1 bg-white rounded-xl px-3 py-1.5 text-sm text-amber-700 font-body"
                >
                  {item.emoji} {item.name} — ₹{item.price}
                </span>
              ))}
            </div>
          </motion.div>
        )}

        {/* All items */}
        <motion.div
          className="bg-white rounded-3xl p-5 card-shadow mb-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
        >
          <h3 className="font-display font-700 text-gray-700 text-sm uppercase tracking-wider mb-3">
            Full Bill
          </h3>
          <div className="space-y-2">
            {items.map(item => (
              <div key={item.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">{item.emoji}</span>
                  <span className="font-body text-gray-700">{item.name}</span>
                </div>
                <span className="font-display font-700 text-gray-600">₹{item.price}</span>
              </div>
            ))}
            <div className="flex justify-between pt-3 border-t-2 border-orange-50 mt-2">
              <span className="font-display font-700 text-gray-700">Total</span>
              <span className="font-display font-800 text-xl text-gray-800">₹{grandTotal}</span>
            </div>
          </div>
        </motion.div>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <Button
            onClick={handleRefresh}
            variant="ghost"
            size="lg"
            className="w-full"
          >
            ↻ Refresh Results
          </Button>
          <Button
            onClick={() => navigate('/')}
            variant="primary"
            size="lg"
            className="w-full"
          >
            Start New Bill
          </Button>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6 font-body">
          Made with ❤️ by Zingy
        </p>
      </div>
    </PageWrapper>
  )
}
