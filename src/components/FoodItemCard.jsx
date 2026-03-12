import { motion } from 'framer-motion'

export default function FoodItemCard({ item, selected, onToggle, disabled = false }) {
  return (
    <motion.div
      onClick={disabled ? undefined : () => onToggle(item.id)}
      className={`
        relative rounded-2xl p-4 cursor-pointer transition-all duration-200 select-none
        ${selected
          ? 'bg-gradient-to-br from-primary/10 to-accent/10 border-2 border-primary ring-2 ring-primary/20'
          : 'bg-white border-2 border-gray-100 hover:border-primary/30'
        }
        ${disabled ? 'cursor-default' : ''}
        card-shadow
      `}
      whileHover={disabled ? {} : { y: -2, scale: 1.01 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      layout
    >
      {/* Selection indicator */}
      {selected && (
        <motion.div
          className="absolute top-3 right-3 w-6 h-6 bg-primary rounded-full flex items-center justify-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
        >
          <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </motion.div>
      )}

      <div className="flex items-center gap-4">
        {/* Emoji */}
        <div className={`
          w-14 h-14 rounded-xl flex items-center justify-center text-3xl
          ${selected ? 'bg-white shadow-md' : 'bg-orange-50'}
          transition-all duration-200
        `}>
          {item.emoji}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className={`font-display font-700 text-lg leading-tight ${selected ? 'text-primary' : 'text-gray-800'}`}>
            {item.name}
          </p>
          <p className="text-sm text-gray-400 mt-0.5">tap to select</p>
        </div>

        {/* Price */}
        <div className={`
          font-display font-800 text-xl
          ${selected ? 'text-primary' : 'text-gray-700'}
        `}>
          ₹{item.price}
        </div>
      </div>
    </motion.div>
  )
}
