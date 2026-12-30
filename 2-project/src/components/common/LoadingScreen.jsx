import { motion } from 'framer-motion'
import { BrandLogo } from './BrandLogo'

export function LoadingScreen({ message = 'Initializing PLAYNEX Core...' }) {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#06070d] cyber-grid relative overflow-hidden">
      <div className="glow-orb w-80 h-80 bg-purple-600 -top-20 -left-20" />
      <div className="glow-orb w-80 h-80 bg-cyan-500 -bottom-20 -right-20" />
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-5 relative z-10"
      >
        <BrandLogo size="lg" showTagline />
        <div className="w-56 h-1.5 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-400"
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ repeat: Infinity, duration: 1.15, ease: 'easeInOut' }}
          />
        </div>
        <p className="text-xs font-heading tracking-widest uppercase text-slate-400">{message}</p>
      </motion.div>
    </div>
  )
}
