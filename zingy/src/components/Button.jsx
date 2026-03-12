import { motion } from 'framer-motion'

export default function Button({ children, onClick, variant = 'primary', size = 'md', className = '', disabled = false, type = 'button' }) {
  const variants = {
    primary: 'bg-gradient-to-r from-primary to-accent text-white btn-shadow',
    secondary: 'bg-white text-primary border-2 border-primary/30 hover:border-primary',
    ghost: 'bg-white/60 backdrop-blur-sm text-gray-700 border border-gray-200',
    success: 'bg-gradient-to-r from-secondary to-emerald-500 text-white shadow-lg shadow-emerald-200',
  }

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        font-display font-600 rounded-2xl transition-all duration-200
        ${variants[variant]} ${sizes[size]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      whileHover={disabled ? {} : { scale: 1.03, y: -2 }}
      whileTap={disabled ? {} : { scale: 0.97 }}
    >
      {children}
    </motion.button>
  )
}
