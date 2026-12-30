import { motion } from 'framer-motion'

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  icon: Icon,
  ...props
}) {
  const variants = {
    primary: 'btn-neon-primary text-white font-semibold',
    secondary:
      'bg-white/5 hover:bg-white/10 text-slate-100 border border-white/15 hover:border-cyan-400/40',
    ghost: 'bg-transparent hover:bg-white/8 text-slate-300 hover:text-white',
    danger:
      'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 hover:border-rose-400/60',
    cyan: 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/40 hover:border-cyan-300',
  }

  const sizes = {
    sm: 'px-3.5 py-2 text-xs rounded-xl gap-1.5',
    md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-6 py-3.5 text-base rounded-2xl gap-2.5',
  }

  return (
    <motion.button
      whileTap={disabled ? undefined : { scale: 0.97 }}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center font-heading cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {Icon && <Icon className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />}
      {children}
    </motion.button>
  )
}
