import { Calendar, CheckCircle2, Info, Trophy, Users } from 'lucide-react'
import { getGameBySlug } from '../../utils/gamesData'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { ProgressBar } from '../common/ProgressBar'

export function TournamentCard({ tournament, isRegistered, onToggleRegister, onOpenDetails }) {
  const game = getGameBySlug(tournament.gameSlug)
  const displayParticipants =
    tournament.participantsCount + (isRegistered && tournament.status !== 'Completed' ? 1 : 0)
  const statusVariant =
    tournament.status === 'Live'
      ? 'emerald'
      : tournament.status === 'Upcoming'
        ? 'cyan'
        : 'slate'

  return (
    <div className="glass-panel glass-panel-hover rounded-2xl overflow-hidden flex flex-col">
      <div className="relative h-40 overflow-hidden bg-[#0a0c18]">
        {game?.thumbnail && (
          <img
            src={game.thumbnail}
            alt={tournament.title}
            className="w-full h-full object-cover opacity-80"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c16] via-[#0a0c16]/45 to-transparent" />
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <Badge variant={statusVariant}>
            {tournament.status === 'Live' && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            )}
            {tournament.status}
          </Badge>
          <Badge variant="amber">DEMO PRIZE</Badge>
        </div>
        <div className="absolute bottom-3 left-4 right-4">
          <p className="text-[11px] uppercase tracking-widest text-cyan-300 font-semibold">
            {tournament.gameName}
          </p>
          <h3 className="text-lg font-display font-bold text-white leading-snug">
            {tournament.title}
          </h3>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
          {tournament.description}
        </p>

        <div className="grid grid-cols-2 gap-3 my-4 text-xs">
          <div className="bg-white/[0.03] rounded-xl p-2.5 border border-white/8">
            <p className="text-slate-500 flex items-center gap-1">
              <Trophy className="w-3 h-3 text-amber-400" /> Prize Pool
            </p>
            <p className="text-slate-100 font-semibold mt-0.5">{tournament.prizePool}</p>
          </div>
          <div className="bg-white/[0.03] rounded-xl p-2.5 border border-white/8">
            <p className="text-slate-500 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-cyan-400" /> Start Date
            </p>
            <p className="text-slate-100 font-semibold mt-0.5">
              {new Date(tournament.startDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex justify-between text-[11px] text-slate-400 mb-1.5">
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3 text-purple-300" /> Participants
            </span>
            <span className="text-white font-medium">
              {displayParticipants} / {tournament.maxParticipants}
            </span>
          </div>
          <ProgressBar value={displayParticipants} max={tournament.maxParticipants} className="h-1.5" />
        </div>

        <div className="mt-auto flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={Info}
            onClick={() => onOpenDetails(tournament)}
            className="flex-1"
          >
            Details
          </Button>
          {tournament.status !== 'Completed' && (
            <Button
              variant={isRegistered ? 'cyan' : 'primary'}
              size="sm"
              icon={isRegistered ? CheckCircle2 : undefined}
              onClick={() => onToggleRegister(tournament.id)}
              className="flex-1"
            >
              {isRegistered ? 'Registered' : 'Enter Free'}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
