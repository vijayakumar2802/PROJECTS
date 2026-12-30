import { Gamepad2, History, Search, Trash2, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { GlassCard } from '../components/common/GlassCard'
import { PageHeader } from '../components/common/PageHeader'
import { DashboardLayout } from '../components/layout/MainLayout'
import { useGameData } from '../hooks/useGameData'
import { GAMES } from '../utils/gamesData'
import { formatDateTime, formatNumber } from '../utils/storage'

export function GameHistoryPage() {
  const { data, stats, clearHistory } = useGameData()
  const [gameFilter, setGameFilter] = useState('all')
  const [query, setQuery] = useState('')

  const history = data.history || []

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return history.filter((item) => {
      const okGame = gameFilter === 'all' || item.gameSlug === gameFilter
      const okQ =
        !q ||
        item.gameTitle.toLowerCase().includes(q) ||
        (item.details || '').toLowerCase().includes(q) ||
        item.difficulty.toLowerCase().includes(q)
      return okGame && okQ
    })
  }, [gameFilter, history, query])

  const barData = GAMES.map((g) => ({
    name: g.title.split(' ')[0],
    best: data.bestScores?.[g.slug] || 0,
  }))

  return (
    <DashboardLayout>
      <PageHeader
        badge="Session Archive"
        title="Game History"
        subtitle="Review every completed match, filter by game, and analyze your best score distribution."
        actions={
          history.length > 0 && (
            <Button
              variant="danger"
              size="sm"
              icon={Trash2}
              onClick={() => {
                if (window.confirm('Clear all saved game history entries?')) clearHistory()
              }}
            >
              Clear History
            </Button>
          )
        }
      />

      {/* Quick Stats + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-7">
        <div className="space-y-4">
          <GlassCard className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase text-slate-400">Sessions Logged</p>
              <p className="text-3xl font-display font-extrabold text-white mt-1">
                {stats.totalGames}
              </p>
            </div>
            <History className="w-8 h-8 text-purple-300" />
          </GlassCard>
          <GlassCard className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase text-slate-400">Total Wins</p>
              <p className="text-3xl font-display font-extrabold text-emerald-300 mt-1">
                {stats.totalWins}
              </p>
            </div>
            <Trophy className="w-8 h-8 text-emerald-300" />
          </GlassCard>
          <GlassCard className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase text-slate-400">Cumulative Score</p>
              <p className="text-3xl font-display font-extrabold text-cyan-300 mt-1">
                {formatNumber(stats.totalScore)}
              </p>
            </div>
            <Gamepad2 className="w-8 h-8 text-cyan-300" />
          </GlassCard>
        </div>

        <GlassCard className="p-5 lg:col-span-2">
          <h3 className="text-sm font-display font-bold text-white mb-4">
            Best Score by Game
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 5, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0c1020',
                    border: '1px solid rgba(34,211,238,0.4)',
                    borderRadius: '12px',
                    color: '#f1f5f9',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="best" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by game, difficulty, or notes..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#090d1c] border border-white/12 text-sm text-white focus:border-cyan-400 focus:outline-none"
          />
        </div>
        <select
          value={gameFilter}
          onChange={(e) => setGameFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-[#090d1c] border border-white/12 text-sm text-slate-200 focus:border-cyan-400 focus:outline-none"
        >
          <option value="all">All Games</option>
          {GAMES.map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.title}
            </option>
          ))}
        </select>
      </div>

      {/* History Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={History}
          title="No game sessions found"
          description="Play any game inside PLAYNEX to start logging your match archive here."
          action={
            <Link to="/explore">
              <Button size="sm">Play Now</Button>
            </Link>
          }
        />
      ) : (
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[11px] font-display uppercase tracking-widest text-slate-400 bg-white/[0.02]">
                  <th className="py-3.5 px-5">Game</th>
                  <th className="py-3.5 px-5">Result</th>
                  <th className="py-3.5 px-5">Difficulty</th>
                  <th className="py-3.5 px-5">Score</th>
                  <th className="py-3.5 px-5">XP</th>
                  <th className="py-3.5 px-5">Notes</th>
                  <th className="py-3.5 px-5 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-3.5 px-5 font-heading font-semibold text-white">
                      <Link to={`/play/${item.gameSlug}`} className="hover:text-cyan-300">
                        {item.gameTitle}
                      </Link>
                    </td>
                    <td className="py-3.5 px-5">
                      <Badge variant={item.won ? 'emerald' : 'slate'}>
                        {item.won ? 'Victory' : 'Completed'}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-5 capitalize text-slate-300">{item.difficulty}</td>
                    <td className="py-3.5 px-5 font-display font-bold text-cyan-300">
                      {formatNumber(item.score)}
                    </td>
                    <td className="py-3.5 px-5 text-purple-300 font-semibold">+{item.xpEarned}</td>
                    <td className="py-3.5 px-5 text-xs text-slate-400">{item.details || '—'}</td>
                    <td className="py-3.5 px-5 text-right text-xs text-slate-500 whitespace-nowrap">
                      {formatDateTime(item.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}
    </DashboardLayout>
  )
}
