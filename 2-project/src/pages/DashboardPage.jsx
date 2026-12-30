import { ArrowRight, Award, Flame, Gamepad2, Heart, Sparkles, Trophy, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { GlassCard } from '../components/common/GlassCard'
import { ProgressBar } from '../components/common/ProgressBar'
import { ActivityChart } from '../components/dashboard/ActivityChart'
import { LevelBanner } from '../components/dashboard/LevelBanner'
import { RecentActivity } from '../components/dashboard/RecentActivity'
import { StatCard } from '../components/dashboard/StatCard'
import { GameCard } from '../components/games/GameCard'
import { DashboardLayout } from '../components/layout/MainLayout'
import { useAuth } from '../hooks/useAuth'
import { useGameData } from '../hooks/useGameData'
import { ACHIEVEMENTS } from '../utils/achievements'
import { GAMES } from '../utils/gamesData'
import { formatNumber } from '../utils/storage'

export function DashboardPage() {
  const { user } = useAuth()
  const { data, stats } = useGameData()

  const favoriteGames = GAMES.filter((g) => (data.favorites || []).includes(g.slug))
  const recommendedGames = GAMES.filter(
    (g) => !(data.history || []).some((h) => h.gameSlug === g.slug)
  ).slice(0, 4)
  const fallbackRecommended = recommendedGames.length > 0 ? recommendedGames : GAMES.slice(0, 4)

  const unlockedSet = new Set(data.unlockedAchievements || [])

  return (
    <DashboardLayout>
      <LevelBanner user={user} stats={stats} />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
        <StatCard
          icon={Gamepad2}
          label="Total Games Played"
          value={stats.totalGames}
          subtext={`${stats.uniqueGamesPlayed}/8 unique games tried`}
          accent="purple"
          delay={0}
        />
        <StatCard
          icon={Trophy}
          label="Total Wins"
          value={stats.totalWins}
          subtext={`${stats.winRate}% win rate`}
          accent="emerald"
          delay={0.05}
        />
        <StatCard
          icon={Flame}
          label="Highest Score"
          value={formatNumber(stats.highestScore)}
          subtext={`${formatNumber(stats.totalScore)} cumulative pts`}
          accent="cyan"
          delay={0.1}
        />
        <StatCard
          icon={Award}
          label="Achievements"
          value={`${unlockedSet.size}/${ACHIEVEMENTS.length}`}
          subtext={`Level ${stats.level} · ${stats.levelInfo.totalXp} XP`}
          accent="amber"
          delay={0.15}
        />
      </div>

      {/* Telemetry Chart & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <ActivityChart history={data.history} />
        </div>
        <div className="lg:col-span-1">
          <RecentActivity history={data.history} limit={5} />
        </div>
      </div>

      {/* Achievements Quick Tracker */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-display font-bold text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-300" /> Achievement Progress
          </h2>
          <Link to="/achievements">
            <Button variant="ghost" size="sm" icon={ArrowRight}>
              View All 16
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACHIEVEMENTS.slice(0, 4).map((ach) => {
            const prog = ach.getProgress(stats)
            const done = unlockedSet.has(ach.id) || prog >= ach.target
            return (
              <GlassCard key={ach.id} className={`p-4 ${done ? 'border-amber-400/40' : ''}`}>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant={done ? 'amber' : 'slate'}>
                    {done ? 'Unlocked' : ach.rarity}
                  </Badge>
                  <span className="text-[11px] font-semibold text-cyan-300">+{ach.xpReward} XP</span>
                </div>
                <h3 className="font-heading font-bold text-sm text-white">{ach.title}</h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{ach.description}</p>
                <div className="mt-3">
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                    <span>Progress</span>
                    <span>
                      {Math.min(prog, ach.target)}/{ach.target}
                    </span>
                  </div>
                  <ProgressBar value={prog} max={ach.target} className="h-1.5" />
                </div>
              </GlassCard>
            )
          })}
        </div>
      </section>

      {/* Favourite Games */}
      {favoriteGames.length > 0 && (
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-display font-bold text-white flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-400 fill-rose-400" /> Favourite Games
            </h2>
            <Link to="/my-games">
              <Button variant="ghost" size="sm" icon={ArrowRight}>
                Manage Vault
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {favoriteGames.slice(0, 4).map((g, i) => (
              <GameCard key={g.id} game={g} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* Recommended Games */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-display font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-300" /> Recommended For You
          </h2>
          <Link to="/explore">
            <Button variant="ghost" size="sm" icon={ArrowRight}>
              Explore Library
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {fallbackRecommended.map((g, i) => (
            <GameCard key={g.id} game={g} index={i} />
          ))}
        </div>
      </section>
    </DashboardLayout>
  )
}
