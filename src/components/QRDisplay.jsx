import { QRCodeSVG } from 'qrcode.react'
import { motion } from 'framer-motion'
import { useState } from 'react'

export default function QRDisplay({ sessionId, joinUrl }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (e) {
      // fallback
    }
  }

  return (
    <motion.div
      className="bg-white rounded-3xl p-6 card-shadow flex flex-col items-center gap-4"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
    >
      {/* Header */}
      <div className="text-center">
        <p className="font-display font-700 text-gray-800 text-lg">Session Ready! 🎉</p>
        <p className="text-gray-500 text-sm mt-1">Share this QR or link with your group</p>
      </div>

      {/* QR Code */}
      <motion.div
        className="p-4 bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl"
        whileHover={{ scale: 1.02 }}
      >
        <QRCodeSVG
          value={joinUrl}
          size={180}
          bgColor="transparent"
          fgColor="#FF8A00"
          level="H"
          includeMargin={false}
        />
      </motion.div>

      {/* Session ID Badge */}
      <div className="flex items-center gap-2 bg-orange-50 rounded-2xl px-5 py-3">
        <span className="text-gray-500 text-sm font-body">Session ID:</span>
        <span className="font-display font-800 text-primary text-xl tracking-widest">{sessionId}</span>
      </div>

      {/* Copy link */}
      <motion.button
        onClick={handleCopy}
        className={`
          w-full py-3 rounded-xl text-sm font-display font-600 transition-all duration-200
          ${copied
            ? 'bg-secondary/20 text-secondary border-2 border-secondary'
            : 'bg-gray-50 text-gray-600 border-2 border-gray-100 hover:border-primary/30 hover:text-primary'
          }
        `}
        whileTap={{ scale: 0.97 }}
      >
        {copied ? '✓ Link Copied!' : '🔗 Copy Join Link'}
      </motion.button>
    </motion.div>
  )
}
