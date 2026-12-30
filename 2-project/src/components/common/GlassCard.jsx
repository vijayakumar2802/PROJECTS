export function GlassCard({ children, className = '', hover = false, glow = false, ...props }) {
  return (
    <div
      className={`glass-panel rounded-2xl ${hover ? 'glass-panel-hover' : ''} ${
        glow ? 'neon-border' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
