function makeSvgAvatar(bg1, bg2, accent, shape) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" rx="28" fill="url(#g)"/>
    <circle cx="60" cy="60" r="46" fill="rgba(6,7,13,0.42)" stroke="${accent}" stroke-width="2" stroke-opacity="0.55"/>
    ${shape}
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export const PRESET_AVATARS = [
  {
    id: 'phantom',
    label: 'Cyber Phantom',
    src: makeSvgAvatar(
      '#581c87',
      '#0e7490',
      '#22d3ee',
      '<path d="M35 76 L60 30 L85 76 Z" fill="none" stroke="#22d3ee" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="60" r="8" fill="#c084fc"/>'
    ),
  },
  {
    id: 'nova',
    label: 'Nova Striker',
    src: makeSvgAvatar(
      '#312e81',
      '#7e22ce',
      '#c084fc',
      '<polygon points="60,26 70,50 96,50 74,66 82,92 60,76 38,92 46,66 24,50 50,50" fill="#c084fc" fill-opacity="0.88"/>'
    ),
  },
  {
    id: 'pulse',
    label: 'Pulse Pilot',
    src: makeSvgAvatar(
      '#0f172a',
      '#1d4ed8',
      '#38bdf8',
      '<path d="M22 62 H42 L52 38 L68 82 L78 56 H98" fill="none" stroke="#22d3ee" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
  },
  {
    id: 'viper',
    label: 'Neon Viper',
    src: makeSvgAvatar(
      '#1e1b4b',
      '#0891b2',
      '#a855f7',
      '<rect x="36" y="36" width="48" height="48" rx="12" transform="rotate(45 60 60)" fill="none" stroke="#a855f7" stroke-width="4"/><circle cx="50" cy="56" r="5" fill="#22d3ee"/><circle cx="70" cy="56" r="5" fill="#22d3ee"/>'
    ),
  },
  {
    id: 'apex',
    label: 'Apex Core',
    src: makeSvgAvatar(
      '#4c1d95',
      '#1e3a8a',
      '#60a5fa',
      '<circle cx="60" cy="60" r="24" fill="none" stroke="#60a5fa" stroke-width="4"/><circle cx="60" cy="60" r="10" fill="#22d3ee"/><path d="M60 22 V36 M60 84 V98 M22 60 H36 M84 60 H98" stroke="#c084fc" stroke-width="4" stroke-linecap="round"/>'
    ),
  },
  {
    id: 'zero',
    label: 'Zero Glitch',
    src: makeSvgAvatar(
      '#083344',
      '#6b21a8',
      '#38bdf8',
      '<path d="M38 42 H82 L50 78 H82" fill="none" stroke="#38bdf8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
  },
]

export const DEFAULT_AVATAR = PRESET_AVATARS[0].src
