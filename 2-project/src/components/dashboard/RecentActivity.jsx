import { ArrowRight, Clock, Gamepad2, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatRelativeTime } from '../../utils/storage'
import { Badge } from '../common/Badge'
import { GlassCard } from '../common/GlassCard'

export function RecentActivity({ history = [], limit = 6 }) {
  const items = history.slice(0, limit)

  return (
    <GlassCard className="p-5 sm:p-6 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-display font-bold text-white tracking-wide">
          Recent Activity
        </h3>
        <Link
          to="/history"
          className="text-xs font-heading text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1"
        >
          View all <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
          <Gamepad2 className="w-10 h-10 text-slate-600 mb-3" />
          <p className="text-sm text-slate-400">No matches recorded yet.</p>
          <Link to="/explore" className="text-xs text-purple-300 hover:text-purple-200 mt-1.5">
            Launch your first game →
          </Link>
        </div>
      ) : (
        <div className="space-y-2.5 flex-1">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    item.won
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                  }`}
                >
                  {item.won ? <Trophy className="w-4 h-4" /> : <Gamepad2 className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-heading font-semibold text-white truncate">
                    {item.gameTitle}
                  </p>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3 h-3" /> {formatRelativeTime(item.timestamp)} ·{' '}
                    <span className="capitalize">{item.difficulty}</span>
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-display font-bold text-cyan-300">{item.score} pts</p>
                <Badge variant={item.won ? 'emerald' : 'slate'} className="mt-0.5 text-[10px]">
                  {item.won ? 'Victory' : `+${item.xpEarned} XP`}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  )
}
