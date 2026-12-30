import { motion } from 'framer-motion'
import {
  ArrowRight,
  Brain,
  Crown,
  Flame,
  Gamepad2,
  Grid2x2,
  Play,
  Puzzle,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  Users,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar } from '../components/common/Avatar'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { GlassCard } from '../components/common/GlassCard'
import { GameCard } from '../components/games/GameCard'
import { PublicLayout } from '../components/layout/MainLayout'
import { useAuth } from '../hooks/useAuth'
import { useGameData } from '../hooks/useGameData'
import { GAME_CATEGORIES, GAMES, heroBanner } from '../utils/gamesData'
import { formatNumber } from '../utils/storage'

const CAT_ICONS = {
  Arcade: Zap,
  Strategy: Swords,
  Puzzle: Puzzle,
  Brain: Brain,
}

export function HomePage() {
  const { isAuthenticated } = useAuth()
  const { getLeaderboard, tournaments } = useGameData()
  const topPlayers = getLeaderboard('all').slice(0, 5)
  const featuredGames = GAMES.slice(0, 4)

  return (
    <PublicLayout>
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0">
          <img
            src={heroBanner}
            alt="PLAYNEX futuristic gaming arena"
            className="w-full h-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06070d] via-[#06070d]/85 to-[#06070d]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06070d] via-transparent to-[#06070d]/60" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 py-20 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-2xl"
          >
            <Badge variant="cyan" className="mb-5 px-3.5 py-1">
              <Sparkles className="w-3.5 h-3.5" /> Ultimate Browser Gaming Platform
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-black tracking-tight text-white leading-[1.08]">
              PLAY BEYOND <span className="neon-text-gradient">LIMITS</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-300 mt-5 leading-relaxed max-w-xl">
              Launch into <span className="text-white font-semibold">PLAYNEX</span> — a premium
              cyber-arcade where 8 handcrafted playable games, XP leveling, achievements,
              tournaments, and live leaderboards unite.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 mt-8">
              <Link to={isAuthenticated ? '/dashboard' : '/explore'}>
                <Button size="lg" icon={Play}>
                  {isAuthenticated ? 'Open Dashboard' : 'Explore & Play Now'}
                </Button>
              </Link>
              <Link to={isAuthenticated ? '/play/snake' : '/register'}>
                <Button variant="secondary" size="lg" icon={isAuthenticated ? Gamepad2 : ArrowRight}>
                  {isAuthenticated ? 'Quick Play Snake' : 'Create Free Account'}
                </Button>
              </Link>
            </div>

            {/* Platform Stats Strip */}
            <div className="grid grid-cols-3 gap-4 sm:gap-6 mt-12 pt-8 border-t border-white/12 max-w-lg">
              <div>
                <p className="text-2xl sm:text-3xl font-display font-extrabold text-cyan-300">8</p>
                <p className="text-xs text-slate-400 mt-0.5">Playable Games</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-display font-extrabold text-purple-300">16</p>
                <p className="text-xs text-slate-400 mt-0.5">Achievements</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-display font-extrabold text-blue-300">6</p>
                <p className="text-xs text-slate-400 mt-0.5">Tournaments</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Games */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <Badge variant="purple" className="mb-2">
              <Flame className="w-3 h-3" /> Trending Arenas
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white">
              Featured Games
            </h2>
          </div>
          <Link to="/explore">
            <Button variant="secondary" size="sm" icon={ArrowRight}>
              View All 8 Games
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredGames.map((game, i) => (
            <GameCard key={game.id} game={game} index={i} />
          ))}
        </div>
      </section>

      {/* Categories Section */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-end justify-between gap-4 mb-7">
          <div>
            <Badge variant="blue" className="mb-2">
              <Grid2x2 className="w-3 h-3" /> Browse Genres
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white">
              Game Categories
            </h2>
          </div>
          <Link to="/categories" className="text-sm font-heading text-cyan-300 hover:text-cyan-200">
            Explore all →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {GAME_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
            const Icon = CAT_ICONS[cat.id] || Gamepad2
            const count = GAMES.filter((g) => g.category === cat.id).length
            return (
              <Link key={cat.id} to={`/categories?type=${cat.id}`}>
                <GlassCard hover className="p-5 h-full flex flex-col gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-500/25 to-cyan-500/20 border border-purple-400/35 flex items-center justify-center text-cyan-300">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-heading font-bold text-white">{cat.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">{cat.description}</p>
                  </div>
                  <p className="text-xs font-semibold text-purple-300 mt-auto">
                    {count} playable {count === 1 ? 'game' : 'games'} →
                  </p>
                </GlassCard>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Leaderboard & Tournaments Split */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leaderboard Preview */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <Badge variant="amber" className="mb-1.5">
                <Trophy className="w-3 h-3" /> Top Ranked
              </Badge>
              <h3 className="text-xl font-display font-bold text-white">Leaderboard Preview</h3>
            </div>
            <Link to="/leaderboard">
              <Button variant="ghost" size="sm" icon={ArrowRight}>
                Full Top 10
              </Button>
            </Link>
          </div>
          <div className="space-y-2.5">
            {topPlayers.map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/8"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center font-display font-bold text-xs shrink-0 ${
                      idx === 0
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                        : idx === 1
                          ? 'bg-slate-400/20 text-slate-200 border border-slate-300/40'
                          : idx === 2
                            ? 'bg-orange-600/20 text-orange-300 border border-orange-500/40'
                            : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    {idx === 0 ? <Crown className="w-3.5 h-3.5" /> : idx + 1}
                  </span>
                  <Avatar src={p.avatar} alt={p.username} size="xs" />
                  <div className="min-w-0">
                    <p className="text-sm font-heading font-semibold text-white truncate flex items-center gap-1.5">
                      {p.username}
                      {p.isSample ? (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-700/70 text-slate-300 uppercase">
                          Demo
                        </span>
                      ) : (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/25 text-cyan-200 uppercase">
                          You
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-slate-400">LVL {p.level} · {p.wins} wins</p>
                  </div>
                </div>
                <span className="font-display font-bold text-sm text-cyan-300 shrink-0">
                  {formatNumber(p.displayScore)}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 mt-3">
            Includes sample demo players alongside locally saved scores from this browser.
          </p>
        </GlassCard>

        {/* Tournaments Preview */}
        <GlassCard className="p-6 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <Badge variant="emerald" className="mb-1.5">
                <Swords className="w-3 h-3" /> Live & Upcoming
              </Badge>
              <h3 className="text-xl font-display font-bold text-white">Esports Events</h3>
            </div>
            <Link to="/tournaments">
              <Button variant="ghost" size="sm" icon={ArrowRight}>
                All Events
              </Button>
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {tournaments.slice(0, 3).map((tr) => (
              <div
                key={tr.id}
                className="p-4 rounded-2xl bg-white/[0.03] border border-white/8 hover:border-purple-400/35 transition-colors flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={tr.status === 'Live' ? 'emerald' : 'cyan'}>{tr.status}</Badge>
                    <span className="text-[11px] text-slate-400">{tr.gameName}</span>
                  </div>
                  <h4 className="font-heading font-bold text-white text-sm truncate">{tr.title}</h4>
                  <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                    <Users className="w-3 h-3 text-purple-300" /> {tr.participantsCount}/{tr.maxParticipants}
                    <span>·</span>
                    <span className="text-amber-300">{tr.prizePool}</span>
                  </p>
                </div>
                <Link to="/tournaments" className="shrink-0">
                  <Button variant="secondary" size="sm">
                    View
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </GlassCard>
      </section>

      {/* Why PLAYNEX / CTA */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-8">
        <div className="relative overflow-hidden glass-panel neon-border rounded-3xl p-8 sm:p-12 text-center">
          <div className="glow-orb w-80 h-80 bg-purple-600 -top-24 left-10" />
          <div className="glow-orb w-80 h-80 bg-cyan-500 -bottom-24 right-10" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <Badge variant="purple" className="mb-4">
              <ShieldCheck className="w-3.5 h-3.5" /> Free Demo Accounts · Instant Play
            </Badge>
            <h2 className="text-2xl sm:text-4xl font-display font-extrabold text-white">
              Ready to Claim Your <span className="neon-text-gradient">High Score?</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-3">
              Create your local PLAYNEX profile to save every score, unlock 16 achievements, track
              telemetry charts, and enter tournaments.
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-7">
              <Link to={isAuthenticated ? '/explore' : '/register'}>
                <Button size="lg" icon={Play}>
                  {isAuthenticated ? 'Browse All Games' : 'Start Playing Free'}
                </Button>
              </Link>
              {!isAuthenticated && (
                <Link to="/login">
                  <Button variant="secondary" size="lg">
                    Sign In
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
