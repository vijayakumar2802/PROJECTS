export function ProgressBar({ value = 0, max = 100, className = '', barClass = '' }) {
  const pct = Math.min(100, Math.max(0, max > 0 ? (value / max) * 100 : 0))
  return (
    <div className={`w-full h-2.5 rounded-full bg-white/8 overflow-hidden ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-400 ${barClass}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
