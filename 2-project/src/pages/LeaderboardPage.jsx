import { Crown, Info, Medal, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Avatar } from '../components/common/Avatar'
import { Badge } from '../components/common/Badge'
import { GlassCard } from '../components/common/GlassCard'
import { PageHeader } from '../components/common/PageHeader'
import { PublicLayout } from '../components/layout/MainLayout'
import { useGameData } from '../hooks/useGameData'
import { GAMES } from '../utils/gamesData'
import { formatNumber } from '../utils/storage'

export function LeaderboardPage() {
  const { getLeaderboard } = useGameData()
  const [gameFilter, setGameFilter] = useState('all')
  const rows = getLeaderboard(gameFilter)
  const top3 = rows.slice(0, 3)

  const podiumOrder = top3.length === 3 ? [top3[1], top3[0], top3[2]] : top3
  const podiumMeta = [
    { rank: 2, label: 'Silver', height: 'md:mt-8', border: 'border-slate-300/45', glow: 'shadow-[0_0_24px_rgba(203,213,225,0.18)]', text: 'text-slate-200', Icon: Medal },
    { rank: 1, label: 'Gold', height: 'md:mt-0', border: 'border-amber-400/60', glow: 'shadow-[0_0_36px_rgba(251,191,36,0.28)]', text: 'text-amber-300', Icon: Crown },
    { rank: 3, label: 'Bronze', height: 'md:mt-12', border: 'border-orange-500/45', glow: 'shadow-[0_0_22px_rgba(249,115,22,0.18)]', text: 'text-orange-300', Icon: Medal },
  ]

  return (
    <PublicLayout>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
        <PageHeader
          badge="Global Rankings"
          title="Leaderboard"
          subtitle="Top 10 players ranked by cumulative score or individual game high scores."
        />

        {/* Clear sample vs real score notice */}
        <div className="mb-7 p-4 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 flex items-start gap-3 text-xs sm:text-sm text-cyan-100">
          <Info className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
          <div>
            <strong>Demo Leaderboard Notice:</strong> Entries marked{' '}
            <span className="px-1.5 py-0.5 rounded bg-slate-700/80 text-slate-200 text-[10px] font-semibold uppercase mx-1">
              Sample Demo
            </span>{' '}
            are seeded sample players for showcase purposes. Entries marked{' '}
            <span className="px-1.5 py-0.5 rounded bg-cyan-500/25 text-cyan-200 text-[10px] font-semibold uppercase mx-1">
              Local Player
            </span>{' '}
            reflect real scores saved in this browser&apos;s LocalStorage.
          </div>
        </div>

        {/* Game filter tabs */}
        <div className="flex flex-wrap gap-2 mb-9">
          <button
            onClick={() => setGameFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs font-heading font-semibold border cursor-pointer transition-all ${
              gameFilter === 'all'
                ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white border-transparent'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            All Games (Total Score)
          </button>
          {GAMES.map((g) => (
            <button
              key={g.slug}
              onClick={() => setGameFilter(g.slug)}
              className={`px-3.5 py-2 rounded-xl text-xs font-heading font-semibold border cursor-pointer transition-all ${
                gameFilter === g.slug
                  ? 'bg-purple-500/25 border-purple-400/50 text-white'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              {g.title}
            </button>
          ))}
        </div>

        {/* Top 3 Podium */}
        {top3.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10 items-end">
            {podiumOrder.map((player, idx) => {
              const meta = top3.length === 3 ? podiumMeta[idx] : podiumMeta[1]
              const Icon = meta.Icon
              return (
                <GlassCard
                  key={player.id}
                  className={`p-6 text-center border ${meta.border} ${meta.glow} ${meta.height} flex flex-col items-center`}
                >
                  <div className={`inline-flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-widest mb-3 ${meta.text}`}>
                    <Icon className="w-4 h-4" /> #{meta.rank} {meta.label}
                  </div>
                  <Avatar src={player.avatar} alt={player.username} size="xl" ring />
                  <h3 className="text-lg font-display font-bold text-white mt-3">
                    {player.username}
                  </h3>
                  <Badge variant={player.isSample ? 'slate' : 'cyan'} className="mt-1">
                    {player.isSample ? 'Sample Demo' : player.isCurrentUser ? 'You (Local)' : 'Local Player'}
                  </Badge>
                  <p className={`text-2xl font-display font-black mt-3 ${meta.text}`}>
                    {formatNumber(player.displayScore)}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    LVL {player.level} · {player.wins} wins
                  </p>
                </GlassCard>
              )
            })}
          </div>
        )}

        {/* Full Top 10 Table */}
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] font-display uppercase tracking-widest text-slate-400 bg-white/[0.02]">
                  <th className="py-3.5 px-5">Rank</th>
                  <th className="py-3.5 px-5">Player</th>
                  <th className="py-3.5 px-5">Source</th>
                  <th className="py-3.5 px-5">Level</th>
                  <th className="py-3.5 px-5">Wins / Played</th>
                  <th className="py-3.5 px-5 text-right">
                    {gameFilter === 'all' ? 'Total Score' : 'Best Score'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-sm">
                {rows.map((p, i) => {
                  const rank = i + 1
                  return (
                    <tr
                      key={p.id}
                      className={`transition-colors ${
                        p.isCurrentUser
                          ? 'bg-cyan-500/10 hover:bg-cyan-500/15'
                          : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <td className="py-3.5 px-5 font-display font-bold">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-lg text-xs ${
                            rank === 1
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                              : rank === 2
                                ? 'bg-slate-400/20 text-slate-200 border border-slate-300/40'
                                : rank === 3
                                  ? 'bg-orange-600/20 text-orange-300 border border-orange-500/40'
                                  : 'bg-white/5 text-slate-400'
                          }`}
                        >
                          {rank === 1 ? <Trophy className="w-4 h-4" /> : `#${rank}`}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <Avatar src={p.avatar} alt={p.username} size="sm" />
                          <div>
                            <p className="font-heading font-semibold text-white">{p.username}</p>
                            <p className="text-xs text-slate-500">{p.fullName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5">
                        <Badge variant={p.isSample ? 'slate' : 'cyan'}>
                          {p.isSample ? 'Sample Demo' : p.isCurrentUser ? 'You (Local)' : 'Local Player'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-5 text-purple-300 font-semibold">LVL {p.level}</td>
                      <td className="py-3.5 px-5 text-slate-300">
                        {p.wins} / {p.gamesPlayed}
                      </td>
                      <td className="py-3.5 px-5 text-right font-display font-bold text-cyan-300">
                        {formatNumber(p.displayScore)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </PublicLayout>
  )
}
