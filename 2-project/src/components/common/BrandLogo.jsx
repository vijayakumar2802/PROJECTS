export function BrandLogo({ size = 'md', showTagline = false }) {
  const sizes = {
    sm: { box: 'w-8 h-8', text: 'text-lg' },
    md: { box: 'w-9 h-9', text: 'text-xl' },
    lg: { box: 'w-12 h-12', text: 'text-2xl' },
  }
  const s = sizes[size] || sizes.md

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${s.box} relative rounded-xl bg-gradient-to-br from-purple-600 via-blue-500 to-cyan-400 p-[1.5px] shadow-[0_0_20px_rgba(168,85,247,0.4)]`}
      >
        <div className="w-full h-full rounded-[10px] bg-[#070812] flex items-center justify-center">
          <svg viewBox="0 0 36 36" className="w-5/6 h-5/6" fill="none">
            <defs>
              <linearGradient id="brandGrad" x1="0" y1="0" x2="36" y2="36">
                <stop offset="0%" stopColor="#c084fc" />
                <stop offset="50%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
            <path
              d="M9 28V8h9.5c4.8 0 7.7 2.4 7.7 6.5 0 4.2-2.9 6.6-7.7 6.6h-4.4V28H9zm5.1-10.8h4c1.9 0 3-.9 3-2.6 0-1.6-1.1-2.5-3-2.5h-4v5.1z"
              fill="url(#brandGrad)"
            />
            <circle cx="26.5" cy="25.5" r="2.6" fill="#22d3ee" />
          </svg>
        </div>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${s.text} font-display font-extrabold tracking-wider neon-text-gradient`}>
          PLAYNEX
        </span>
        {showTagline && (
          <span className="text-[10px] tracking-[0.22em] text-slate-400 uppercase mt-0.5">
            Next-Gen Arena
          </span>
        )}
      </div>
    </div>
  )
}
