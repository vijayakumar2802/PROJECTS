import { Clock, Compass, Heart, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { GlassCard } from '../components/common/GlassCard'
import { PageHeader } from '../components/common/PageHeader'
import { GameCard } from '../components/games/GameCard'
import { DashboardLayout } from '../components/layout/MainLayout'
import { useGameData } from '../hooks/useGameData'
import { GAMES, getGameBySlug } from '../utils/gamesData'
import { formatNumber } from '../utils/storage'

export function MyGamesPage() {
  const { data } = useGameData()
  const favorites = GAMES.filter((g) => (data.favorites || []).includes(g.slug))

  const recentSlugs = Array.from(new Set((data.history || []).map((h) => h.gameSlug)))
  const recentGames = recentSlugs.map((slug) => getGameBySlug(slug)).filter(Boolean)

  return (
    <DashboardLayout>
      <PageHeader
        badge="Personal Vault"
        title="My Games"
        subtitle="Access your saved favourites, jump back into recently played titles, and track your personal bests."
        actions={
          <Link to="/explore">
            <Button variant="secondary" icon={Compass} size="sm">
              Browse Library
            </Button>
          </Link>
        }
      />

      {/* Favourites */}
      <section className="mb-10">
        <h2 className="text-lg font-display font-bold text-white flex items-center gap-2 mb-4">
          <Heart className="w-4 h-4 text-rose-400 fill-rose-400" /> Favourite Games (
          {favorites.length})
        </h2>
        {favorites.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No favourites saved yet"
            description="Tap the heart icon on any game card to pin it to your personal vault."
            action={
              <Link to="/explore">
                <Button size="sm">Explore Games</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {favorites.map((g, i) => (
              <GameCard key={g.id} game={g} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Played */}
      <section className="mb-10">
        <h2 className="text-lg font-display font-bold text-white flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-cyan-300" /> Recently Played ({recentGames.length})
        </h2>
        {recentGames.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No play sessions yet"
            description="Launch any game in PLAYNEX and it will appear here for instant replay."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {recentGames.map((g, i) => (
              <GameCard key={g.id} game={g} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Personal Best Matrix */}
      <section>
        <h2 className="text-lg font-display font-bold text-white flex items-center gap-2 mb-4">
          <Trophy className="w-4 h-4 text-amber-300" /> Personal Best Records
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {GAMES.map((g) => {
            const best = data.bestScores?.[g.slug] || 0
            return (
              <GlassCard key={g.id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-heading font-semibold text-white truncate">{g.title}</p>
                  <Badge variant="slate" className="mt-1">
                    {g.category}
                  </Badge>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-display font-extrabold text-amber-300">
                    {formatNumber(best)}
                  </p>
                  <p className="text-[10px] text-slate-500">best pts</p>
                </div>
              </GlassCard>
            )
          })}
        </div>
      </section>
    </DashboardLayout>
  )
}
