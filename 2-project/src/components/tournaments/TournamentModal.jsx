import { Calendar, CheckCircle2, Globe, Play, Trophy, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatDateTime } from '../../utils/storage'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

export function TournamentModal({ tournament, isOpen, onClose, isRegistered, onToggleRegister }) {
  if (!tournament) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={tournament.title}
      subtitle={`${tournament.gameName} · ${tournament.format}`}
      maxWidth="max-w-xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge
            variant={
              tournament.status === 'Live'
                ? 'emerald'
                : tournament.status === 'Upcoming'
                  ? 'cyan'
                  : 'slate'
            }
          >
            {tournament.status}
          </Badge>
          <Badge variant="amber">Demo Prize Data</Badge>
          <Badge variant="purple">{tournament.entryFee}</Badge>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">{tournament.description}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="glass-panel rounded-xl p-3">
            <p className="text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-cyan-300" /> Schedule
            </p>
            <p className="text-white font-semibold mt-1">{formatDateTime(tournament.startDate)}</p>
          </div>
          <div className="glass-panel rounded-xl p-3">
            <p className="text-slate-400 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-purple-300" /> Region & Pool
            </p>
            <p className="text-white font-semibold mt-1">
              {tournament.region} · {tournament.prizePool}
            </p>
          </div>
        </div>

        <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
          <h4 className="text-xs font-display uppercase tracking-widest text-amber-300 flex items-center gap-1.5 mb-2.5">
            <Trophy className="w-3.5 h-3.5" /> Prize Distribution (Demo)
          </h4>
          <ul className="space-y-1.5 text-sm text-slate-200">
            {tournament.prizes.map((p, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
          <h4 className="text-xs font-display uppercase tracking-widest text-purple-300 flex items-center gap-1.5 mb-2">
            <Users className="w-3.5 h-3.5" /> Notable Competitors (Sample)
          </h4>
          <div className="flex flex-wrap gap-2">
            {tournament.sampleParticipants.map((name) => (
              <span
                key={name}
                className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-200"
              >
                {name}
              </span>
            ))}
            {isRegistered && (
              <span className="px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-xs text-cyan-200 font-semibold">
                You (Registered)
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          {tournament.status !== 'Completed' && (
            <Button
              variant={isRegistered ? 'cyan' : 'primary'}
              icon={isRegistered ? CheckCircle2 : undefined}
              onClick={() => onToggleRegister(tournament.id)}
              className="flex-1"
            >
              {isRegistered ? 'Withdraw Entry' : 'Confirm Registration'}
            </Button>
          )}
          <Link to={`/play/${tournament.gameSlug}`} onClick={onClose} className="flex-1">
            <Button variant="secondary" icon={Play} className="w-full">
              Practice Game
            </Button>
          </Link>
        </div>
      </div>
    </Modal>
  )
}
