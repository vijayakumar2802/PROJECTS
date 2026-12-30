import { motion } from 'framer-motion'

export function StatCard({ icon: Icon, label, value, subtext, accent = 'purple', delay = 0 }) {
  const accents = {
    purple: 'from-purple-500/20 to-purple-500/5 border-purple-500/30 text-purple-300',
    cyan: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/30 text-cyan-300',
    blue: 'from-blue-500/20 to-blue-500/5 border-blue-500/30 text-blue-300',
    amber: 'from-amber-500/20 to-amber-500/5 border-amber-500/30 text-amber-300',
    emerald: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/30 text-emerald-300',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="glass-panel glass-panel-hover rounded-2xl p-5 flex items-start justify-between gap-4"
    >
      <div className="min-w-0">
        <p className="text-xs font-heading uppercase tracking-wider text-slate-400">{label}</p>
        <p className="text-2xl sm:text-3xl font-display font-extrabold text-white mt-1.5 tracking-tight">
          {value}
        </p>
        {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
      </div>
      {Icon && (
        <div
          className={`w-12 h-12 rounded-2xl bg-gradient-to-br border flex items-center justify-center shrink-0 ${
            accents[accent] || accents.purple
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
    </motion.div>
  )
}
