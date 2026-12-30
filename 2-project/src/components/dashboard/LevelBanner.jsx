import { Sparkles, Zap } from 'lucide-react'
import { Avatar } from '../common/Avatar'
import { Badge } from '../common/Badge'
import { ProgressBar } from '../common/ProgressBar'

export function LevelBanner({ user, stats }) {
  return (
    <div className="relative overflow-hidden glass-panel neon-border rounded-3xl p-6 sm:p-7 mb-7">
      <div className="glow-orb w-72 h-72 bg-purple-600 -top-24 -left-16" />
      <div className="glow-orb w-64 h-64 bg-cyan-500 -bottom-24 right-10" />
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4 sm:gap-5">
          <Avatar src={user?.avatar} alt={user?.username} size="xl" ring />
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <Badge variant="cyan">
                <Zap className="w-3 h-3" /> Level {stats.level}
              </Badge>
              <Badge variant="purple">
                <Sparkles className="w-3 h-3" /> {stats.levelInfo.title}
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-wide">
              Welcome back, <span className="neon-text-gradient">{user?.username}</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {stats.totalGames > 0
                ? `${stats.totalWins} wins across ${stats.totalGames} sessions (${stats.winRate}% win rate). Ready for the next run?`
                : 'Jump into any game below to earn XP, set high scores, and unlock achievements!'}
            </p>
          </div>
        </div>

        <div className="w-full lg:w-80 bg-black/30 rounded-2xl p-4 border border-white/10">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-heading text-slate-300">Experience Points</span>
            <span className="font-display font-bold text-cyan-300">
              {stats.levelInfo.totalXp} XP
            </span>
          </div>
          <ProgressBar value={stats.levelInfo.progressPercent} max={100} className="h-3" />
          <div className="flex justify-between text-[11px] text-slate-400 mt-2">
            <span>LVL {stats.level}</span>
            <span>
              {stats.levelInfo.currentXp} / {stats.levelInfo.xpForNext} to LVL {stats.level + 1}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
