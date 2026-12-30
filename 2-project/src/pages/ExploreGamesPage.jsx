import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { EmptyState } from '../components/common/EmptyState'
import { PageHeader } from '../components/common/PageHeader'
import { GameCard } from '../components/games/GameCard'
import { PublicLayout } from '../components/layout/MainLayout'
import { GAME_CATEGORIES, GAMES } from '../utils/gamesData'

export function ExploreGamesPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [sortBy, setSortBy] = useState('rating')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = GAMES.filter((g) => {
      const catOk = category === 'all' || g.category === category
      const qOk =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q)) ||
        g.category.toLowerCase().includes(q)
      return catOk && qOk
    })

    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating)
    if (sortBy === 'name') return [...list].sort((a, b) => a.title.localeCompare(b.title))
    return list
  }, [category, query, sortBy])

  return (
    <PublicLayout>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10">
        <PageHeader
          badge="Full Game Library"
          title="Explore Games"
          subtitle="Browse all 8 playable games inside PLAYNEX. Register or log in to launch games, save scores, earn XP, and unlock achievements."
        />

        {/* Filters */}
        <div className="glass-panel rounded-2xl p-4 mb-8 flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search games, tags, or genres..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#090d1c] border border-white/12 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-slate-500"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {GAME_CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-heading font-semibold border transition-all cursor-pointer ${
                  category === c.id
                    ? 'bg-purple-500/25 border-purple-400/50 text-white shadow-[0_0_14px_rgba(168,85,247,0.2)]'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-cyan-300" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#090d1c] border border-white/12 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none cursor-pointer"
            >
              <option value="rating">Top Rated</option>
              <option value="name">A – Z</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No games matched your filter"
            description="Try clearing your search term or selecting All Games."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.map((game, i) => (
              <GameCard key={game.id} game={game} index={i} />
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  )
}
