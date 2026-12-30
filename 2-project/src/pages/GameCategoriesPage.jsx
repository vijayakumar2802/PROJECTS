import { Brain, Gamepad2, Puzzle, Swords, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { GlassCard } from '../components/common/GlassCard'
import { PageHeader } from '../components/common/PageHeader'
import { GameCard } from '../components/games/GameCard'
import { PublicLayout } from '../components/layout/MainLayout'
import { GAME_CATEGORIES, GAMES, getGamesByCategory } from '../utils/gamesData'

const ICONS = {
  all: Gamepad2,
  Arcade: Zap,
  Strategy: Swords,
  Puzzle: Puzzle,
  Brain: Brain,
}

export function GameCategoriesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initial = searchParams.get('type') || 'all'
  const [selected, setSelected] = useState(initial)

  useEffect(() => {
    const param = searchParams.get('type')
    if (param) setSelected(param)
  }, [searchParams])

  const handleSelect = (id) => {
    setSelected(id)
    setSearchParams(id === 'all' ? {} : { type: id })
  }

  const games = getGamesByCategory(selected)

  return (
    <PublicLayout>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10">
        <PageHeader
          badge="Curated Genres"
          title="Game Categories"
          subtitle="Pick your preferred playstyle—from high-speed neon arcade reflexes to strategic Minimax AI and brain-teasing puzzles."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
          {GAME_CATEGORIES.map((cat) => {
            const Icon = ICONS[cat.id] || Gamepad2
            const active = selected.toLowerCase() === cat.id.toLowerCase()
            const count =
              cat.id === 'all'
                ? GAMES.length
                : GAMES.filter((g) => g.category === cat.id).length
            return (
              <button
                key={cat.id}
                onClick={() => handleSelect(cat.id)}
                className="text-left cursor-pointer"
              >
                <GlassCard
                  hover
                  glow={active}
                  className={`p-5 h-full flex flex-col gap-3 transition-all ${
                    active ? 'bg-purple-600/15 border-purple-400/60' : ''
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${
                      active
                        ? 'bg-gradient-to-br from-purple-600 to-cyan-500 border-white/25 text-white'
                        : 'bg-white/5 border-white/10 text-cyan-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-white text-base">{cat.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">{cat.description}</p>
                  </div>
                  <p className="text-[11px] font-semibold text-cyan-300 mt-auto">
                    {count} {count === 1 ? 'game' : 'games'}
                  </p>
                </GlassCard>
              </button>
            )
          })}
        </div>

        <h2 className="text-xl font-display font-bold text-white mb-5">
          {GAME_CATEGORIES.find((c) => c.id.toLowerCase() === selected.toLowerCase())?.name ||
            'All Games'}{' '}
          <span className="text-slate-500 text-base font-heading">({games.length})</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {games.map((g, i) => (
            <GameCard key={g.id} game={g} index={i} />
          ))}
        </div>
      </div>
    </PublicLayout>
  )
}
