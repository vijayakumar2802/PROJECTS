export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="glass-panel rounded-2xl p-10 flex flex-col items-center justify-center text-center">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-300 mb-4">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h3 className="text-lg font-heading font-bold text-white">{title}</h3>
      <p className="text-sm text-slate-400 mt-1.5 max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
