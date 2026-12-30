import {
  Activity,
  Award,
  Brain,
  Compass,
  Crown,
  Flame,
  Gamepad2,
  Heart,
  Layers,
  Lock,
  Rocket,
  Shield,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../components/common/Badge'
import { GlassCard } from '../components/common/GlassCard'
import { PageHeader } from '../components/common/PageHeader'
import { ProgressBar } from '../components/common/ProgressBar'
import { DashboardLayout } from '../components/layout/MainLayout'
import { useGameData } from '../hooks/useGameData'
import { ACHIEVEMENTS, RARITY_STYLES } from '../utils/achievements'

const ICON_MAP = {
  Activity,
  Award,
  Brain,
  Compass,
  Crown,
  Flame,
  Gamepad2,
  Heart,
  Layers,
  Rocket,
  Shield,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Zap,
}

export function AchievementsPage() {
  const { data, stats } = useGameData()
  const [filter, setFilter] = useState('all')
  const unlockedSet = new Set(data.unlockedAchievements || [])

  const enriched = ACHIEVEMENTS.map((a) => {
    const progress = a.getProgress(stats)
    const unlocked = unlockedSet.has(a.id) || progress >= a.target
    return { ...a, progress, unlocked }
  })

  const unlockedCount = enriched.filter((a) => a.unlocked).length
  const totalXpEarned = enriched.filter((a) => a.unlocked).reduce((s, a) => s + a.xpReward, 0)
  const visible = enriched.filter((a) =>
    filter === 'all' ? true : filter === 'unlocked' ? a.unlocked : !a.unlocked
  )

  return (
    <DashboardLayout>
      <PageHeader
        badge="Badges & Milestones"
        title="Achievements"
        subtitle="Play games, hit high scores, and enter tournaments to unlock all 16 cyber-trophies and bonus XP."
      />

      {/* Summary Banner */}
      <GlassCard glow className="p-6 mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/30 to-purple-500/25 border border-amber-400/45 flex items-center justify-center text-amber-300">
            <Trophy className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-400">Completion</p>
            <p className="text-2xl font-display font-extrabold text-white">
              {unlockedCount} / {ACHIEVEMENTS.length} Unlocked
            </p>
            <p className="text-xs text-cyan-300 mt-0.5">{totalXpEarned} bonus XP earned from badges</p>
          </div>
        </div>
        <div className="w-full sm:w-72">
          <div className="flex justify-between text-xs text-slate-400 mb-1.5">
            <span>Trophy Progress</span>
            <span className="text-amber-300 font-semibold">
              {Math.round((unlockedCount / ACHIEVEMENTS.length) * 100)}%
            </span>
          </div>
          <ProgressBar value={unlockedCount} max={ACHIEVEMENTS.length} className="h-3" />
        </div>
      </GlassCard>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {[
          { id: 'all', label: `All (${ACHIEVEMENTS.length})` },
          { id: 'unlocked', label: `Unlocked (${unlockedCount})` },
          { id: 'locked', label: `Locked (${ACHIEVEMENTS.length - unlockedCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-heading font-semibold border cursor-pointer transition-all ${
              filter === tab.id
                ? 'bg-purple-500/25 border-purple-400/50 text-white'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Achievement Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {visible.map((ach) => {
          const Icon = ICON_MAP[ach.icon] || Award
          return (
            <GlassCard
              key={ach.id}
              hover
              className={`p-5 flex flex-col gap-3 transition-all ${
                ach.unlocked
                  ? 'border-amber-400/45 bg-amber-500/[0.04]'
                  : 'opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${
                    ach.unlocked
                      ? 'bg-gradient-to-br from-amber-500/30 to-purple-500/25 border-amber-400/50 text-amber-200'
                      : 'bg-white/5 border-white/10 text-slate-500'
                  }`}
                >
                  {ach.unlocked ? <Icon className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${
                    RARITY_STYLES[ach.rarity] || RARITY_STYLES.Common
                  }`}
                >
                  {ach.rarity}
                </span>
              </div>

              <div>
                <h3 className="font-heading font-bold text-white text-sm flex items-center gap-1.5">
                  {ach.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{ach.description}</p>
              </div>

              <div className="mt-auto pt-2">
                <div className="flex justify-between text-[11px] mb-1.5">
                  <span className={ach.unlocked ? 'text-emerald-300 font-semibold' : 'text-slate-400'}>
                    {ach.unlocked ? 'Completed' : `${Math.min(ach.progress, ach.target)} / ${ach.target}`}
                  </span>
                  <Badge variant="cyan" className="text-[10px] py-0">
                    +{ach.xpReward} XP
                  </Badge>
                </div>
                <ProgressBar
                  value={Math.min(ach.progress, ach.target)}
                  max={ach.target}
                  className="h-1.5"
                />
              </div>
            </GlassCard>
          )
        })}
      </div>
    </DashboardLayout>
  )
}
