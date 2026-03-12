import { motion } from 'framer-motion'

const floatingFoods = ['🍕', '🍟', '🥤', '🍜', '🧆', '🫔', '🥗', '🍣']

export default function AnimatedHero() {
  return (
    <div className="relative w-48 h-48 mx-auto">
      {/* Orbiting food emojis */}
      {floatingFoods.map((food, i) => {
        const angle = (i / floatingFoods.length) * 360
        const rad = (angle * Math.PI) / 180
        const orbitR = 90
        const x = Math.cos(rad) * orbitR
        const y = Math.sin(rad) * orbitR

        return (
          <motion.div
            key={food}
            className="absolute top-1/2 left-1/2 text-2xl"
            style={{ x: x - 16, y: y - 16 }}
            animate={{
              rotate: [0, 360],
              scale: [0.8, 1.1, 0.8],
            }}
            transition={{
              rotate: {
                duration: 12 + i * 1.5,
                repeat: Infinity,
                ease: 'linear',
              },
              scale: {
                duration: 2 + i * 0.3,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.2,
              },
            }}
          >
            {food}
          </motion.div>
        )
      })}

      {/* Center burger */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
      >
        <motion.div
          className="w-28 h-28 bg-gradient-to-br from-orange-100 to-red-100 rounded-full flex items-center justify-center shadow-2xl shadow-orange-200"
          animate={{
            y: [0, -8, 0],
            rotate: [0, 3, -3, 0],
          }}
          transition={{
            duration: 3.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <span className="text-6xl">🍔</span>
        </motion.div>
      </motion.div>
    </div>
  )
}
