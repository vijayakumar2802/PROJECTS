export function PageHeader({ badge, title, subtitle, actions }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
      <div>
        {badge && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-widest bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 mb-3">
            {badge}
          </span>
        )}
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-white tracking-wide">
          {title}
        </h1>
        {subtitle && <p className="text-sm sm:text-base text-slate-400 mt-2 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>}
    </div>
  )
}
