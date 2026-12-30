import { CheckCircle2, Info } from 'lucide-react'
import { Badge } from '../common/Badge'
import { Modal } from '../common/Modal'

export function GameInstructionsModal({ game, isOpen, onClose }) {
  if (!game) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${game.title} — How to Play`}
      subtitle={game.subtitle}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge variant="cyan">{game.category}</Badge>
          <Badge variant="purple">Avg {game.avgDuration}</Badge>
          {game.tags.map((t) => (
            <Badge key={t} variant="slate">
              {t}
            </Badge>
          ))}
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">{game.description}</p>

        <div className="bg-white/5 rounded-2xl p-4 border border-white/10 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-display uppercase tracking-widest text-cyan-300">
            <Info className="w-3.5 h-3.5" /> Mission Instructions
          </div>
          {game.instructions.map((step, i) => (
            <div key={i} className="flex items-start gap-2.5 text-sm text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
              <span>{step}</span>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  )
}
