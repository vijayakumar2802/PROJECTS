export function Badge({ children, variant = 'purple', className = '' }) {
  const styles = {
    purple: 'bg-purple-500/15 text-purple-300 border-purple-500/35',
    cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35',
    blue: 'bg-blue-500/15 text-blue-300 border-blue-500/35',
    emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    amber: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    rose: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
    slate: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border ${
        styles[variant] || styles.purple
      } ${className}`}
    >
      {children}
    </span>
  )
}
