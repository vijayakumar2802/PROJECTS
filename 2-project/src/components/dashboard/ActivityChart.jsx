import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { GlassCard } from '../common/GlassCard'

export function ActivityChart({ history = [] }) {
  const recent = [...history].slice(0, 12).reverse()
  const chartData =
    recent.length > 0
      ? recent.map((item, idx) => ({
          name: `#${idx + 1}`,
          game: item.gameTitle,
          score: item.score,
          xp: item.xpEarned,
        }))
      : [
          { name: 'G1', game: 'Ready', score: 0, xp: 0 },
          { name: 'G2', game: 'Play', score: 0, xp: 0 },
          { name: 'G3', game: 'Score', score: 0, xp: 0 },
          { name: 'G4', game: 'Win', score: 0, xp: 0 },
        ]

  return (
    <GlassCard className="p-5 sm:p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-display font-bold text-white tracking-wide">
            Performance Pulse
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {recent.length > 0
              ? `Last ${recent.length} gameplay sessions (Score vs XP)`
              : 'Play your first games to light up your telemetry chart'}
          </p>
        </div>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#a855f7" stopOpacity={0.5} />
                <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="xpFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
            <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
            <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0c1020',
                border: '1px solid rgba(168,85,247,0.4)',
                borderRadius: '14px',
                color: '#f1f5f9',
                fontSize: '12px',
              }}
              formatter={(value, name) => [value, name === 'score' ? 'Score' : 'XP Earned']}
              labelFormatter={(_, payload) => payload?.[0]?.payload?.game || ''}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#a855f7"
              strokeWidth={2.5}
              fill="url(#scoreFill)"
            />
            <Area
              type="monotone"
              dataKey="xp"
              stroke="#22d3ee"
              strokeWidth={2}
              fill="url(#xpFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  )
}
