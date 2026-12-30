import { DEFAULT_AVATAR } from '../../utils/avatars'

export function Avatar({ src, alt = 'Player', size = 'md', ring = false, className = '' }) {
  const sizes = {
    xs: 'w-7 h-7',
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
  }

  return (
    <div
      className={`${sizes[size] || sizes.md} relative rounded-2xl overflow-hidden shrink-0 ${
        ring
          ? 'p-[2px] bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.28)]'
          : 'border border-white/15 bg-slate-900'
      } ${className}`}
    >
      <img
        src={src || DEFAULT_AVATAR}
        alt={alt}
        className={`w-full h-full object-cover ${ring ? 'rounded-[14px]' : ''}`}
      />
    </div>
  )
}
