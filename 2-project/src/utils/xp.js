export function getXpForLevel(level) {
  return Math.floor(150 * Math.pow(level, 1.35))
}

export function calculateLevelFromXp(totalXp = 0) {
  let level = 1
  let remaining = Math.max(0, totalXp)
  let needed = getXpForLevel(level)

  while (remaining >= needed && level < 99) {
    remaining -= needed
    level += 1
    needed = getXpForLevel(level)
  }

  return {
    level,
    currentXp: Math.round(remaining),
    xpForNext: Math.round(needed),
    progressPercent: Math.min(100, Math.round((remaining / needed) * 100)),
    title: getRankTitle(level),
    totalXp: Math.round(totalXp),
  }
}

export function getRankTitle(level) {
  if (level >= 40) return 'Quantum Legend'
  if (level >= 30) return 'Apex Phantom'
  if (level >= 22) return 'Cyber Vanguard'
  if (level >= 15) return 'Neon Tactician'
  if (level >= 10) return 'Pulse Striker'
  if (level >= 6) return 'Grid Runner'
  if (level >= 3) return 'Arc Challenger'
  return 'Rookie Pilot'
}

export function calculateGameXp({ won, score, difficulty = 'medium', isNewBest = false }) {
  const diffMult = difficulty === 'hard' ? 1.5 : difficulty === 'easy' ? 0.85 : 1.15
  const base = won ? 55 : 25
  const scoreBonus = Math.min(140, Math.floor((score || 0) / 15))
  const bestBonus = isNewBest ? 40 : 0
  return Math.round((base + scoreBonus + bestBonus) * diffMult)
}
