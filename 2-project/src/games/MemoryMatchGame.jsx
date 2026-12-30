import {
  Atom,
  Bolt,
  Cpu,
  Crown,
  Flame,
  Gamepad2,
  Gem,
  Play,
  Rocket,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Swords,
  Trophy,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '../components/common/Button'

const ICONS = [
  { id: 'atom', Icon: Atom, color: 'text-cyan-300' },
  { id: 'bolt', Icon: Bolt, color: 'text-amber-300' },
  { id: 'cpu', Icon: Cpu, color: 'text-purple-300' },
  { id: 'crown', Icon: Crown, color: 'text-yellow-300' },
  { id: 'flame', Icon: Flame, color: 'text-orange-300' },
  { id: 'gamepad', Icon: Gamepad2, color: 'text-blue-300' },
  { id: 'gem', Icon: Gem, color: 'text-fuchsia-300' },
  { id: 'rocket', Icon: Rocket, color: 'text-cyan-200' },
  { id: 'shield', Icon: Shield, color: 'text-indigo-300' },
  { id: 'sparkles', Icon: Sparkles, color: 'text-pink-300' },
  { id: 'star', Icon: Star, color: 'text-emerald-300' },
  { id: 'swords', Icon: Swords, color: 'text-rose-300' },
]

const DIFF_PAIRS = {
  easy: { pairs: 6, cols: 'grid-cols-3 sm:grid-cols-4' },
  medium: { pairs: 8, cols: 'grid-cols-4' },
  hard: { pairs: 12, cols: 'grid-cols-4 sm:grid-cols-6' },
}

function buildDeck(pairCount) {
  const chosen = ICONS.slice(0, pairCount)
  const deck = [...chosen, ...chosen].map((item, idx) => ({
    uid: `${item.id}_${idx}`,
    pairId: item.id,
    Icon: item.Icon,
    color: item.color,
    matched: false,
  }))
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

export function MemoryMatchGame({ difficulty = 'medium', onGameComplete, bestScore = 0, playSound }) {
  const cfg = DIFF_PAIRS[difficulty] || DIFF_PAIRS.medium
  const [cards, setCards] = useState(() => buildDeck(cfg.pairs))
  const [flipped, setFlipped] = useState([])
  const [moves, setMoves] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [status, setStatus] = useState('idle') // idle | playing | won
  const [locked, setLocked] = useState(false)
  const [lastScore, setLastScore] = useState(0)

  const startGame = useCallback(() => {
    setCards(buildDeck(cfg.pairs))
    setFlipped([])
    setMoves(0)
    setElapsed(0)
    setLocked(false)
    setLastScore(0)
    setStatus('playing')
    playSound?.('click')
  }, [cfg.pairs, playSound])

  useEffect(() => {
    setCards(buildDeck(cfg.pairs))
    setFlipped([])
    setMoves(0)
    setElapsed(0)
    setLocked(false)
    setStatus('idle')
  }, [cfg.pairs])

  useEffect(() => {
    if (status !== 'playing') return undefined
    const timer = setInterval(() => setElapsed((t) => t + 1), 1000)
    return () => clearInterval(timer)
  }, [status])

  const handleFlip = (index) => {
    if (status !== 'playing' || locked || flipped.includes(index) || cards[index].matched) return
    playSound?.('memFlip')
    const nextFlipped = [...flipped, index]
    setFlipped(nextFlipped)

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1)
      const [a, b] = nextFlipped
      if (cards[a].pairId === cards[b].pairId) {
        setTimeout(() => {
          playSound?.('memMatch')
          setCards((prev) => {
            const updated = prev.map((c, idx) =>
              idx === a || idx === b ? { ...c, matched: true } : c
            )
            if (updated.every((c) => c.matched)) {
              const totalMoves = moves + 1
              const base = cfg.pairs * 120
              const movePenalty = Math.max(0, (totalMoves - cfg.pairs) * 18)
              const timePenalty = elapsed * 2
              const finalScore = Math.max(120, Math.round(base - movePenalty - timePenalty))
              setLastScore(finalScore)
              setStatus('won')
              playSound?.('memClear')
              onGameComplete?.({
                score: finalScore,
                won: true,
                durationSec: elapsed,
                details: `${cfg.pairs} pairs in ${totalMoves} moves (${elapsed}s)`,
              })
            }
            return updated
          })
          setFlipped([])
        }, 280)
      } else {
        setLocked(true)
        setTimeout(() => {
          playSound?.('memMismatch')
          setFlipped([])
          setLocked(false)
        }, 720)
      }
    }
  }

  const matchedPairs = cards.filter((c) => c.matched).length / 2
  const stars = moves <= cfg.pairs * 1.4 ? 3 : moves <= cfg.pairs * 2.1 ? 2 : 1

  return (
    <div className="flex flex-col items-center gap-5 max-w-2xl mx-auto">
      {/* HUD */}
      <div className="w-full grid grid-cols-4 gap-2.5 text-center">
        <div className="p-2.5 rounded-xl bg-white/5 border border-purple-500/30">
          <p className="text-[10px] uppercase text-slate-400">Pairs</p>
          <p className="text-lg font-display font-bold text-purple-300">
            {matchedPairs}/{cfg.pairs}
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-white/5 border border-cyan-500/30">
          <p className="text-[10px] uppercase text-slate-400">Moves</p>
          <p className="text-lg font-display font-bold text-cyan-300">{moves}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-white/5 border border-blue-500/30">
          <p className="text-[10px] uppercase text-slate-400">Time</p>
          <p className="text-lg font-display font-bold text-blue-300">{elapsed}s</p>
        </div>
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
          <p className="text-[10px] uppercase text-amber-300 flex items-center justify-center gap-0.5">
            <Trophy className="w-2.5 h-2.5" /> Best
          </p>
          <p className="text-lg font-display font-bold text-amber-200">
            {Math.max(bestScore, lastScore)}
          </p>
        </div>
      </div>

      {/* Board */}
      <div className="relative w-full glass-panel rounded-3xl p-4 sm:p-5 border border-purple-500/30">
        <div className={`grid ${cfg.cols} gap-2.5 sm:gap-3`}>
          {cards.map((card, idx) => {
            const isFaceUp = card.matched || flipped.includes(idx)
            const Icon = card.Icon
            return (
              <button
                key={card.uid}
                onClick={() => handleFlip(idx)}
                className="aspect-[3/4] sm:aspect-square perspective-1000 cursor-pointer group"
                aria-label="Memory card"
              >
                <div
                  className={`relative w-full h-full preserve-3d transition-transform duration-300 ${
                    isFaceUp ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Card Back */}
                  <div className="absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-br from-[#171b36] to-[#0b0e1e] border border-purple-500/30 group-hover:border-cyan-400/60 flex items-center justify-center shadow-inner">
                    <div className="w-7 h-7 rounded-lg border border-purple-400/35 rotate-45 flex items-center justify-center">
                      <div className="w-2.5 h-2.5 rounded-sm bg-cyan-400/60" />
                    </div>
                  </div>
                  {/* Card Front */}
                  <div
                    className={`absolute inset-0 backface-hidden rotate-y-180 rounded-2xl flex items-center justify-center border ${
                      card.matched
                        ? 'bg-emerald-500/15 border-emerald-400/55 shadow-[0_0_16px_rgba(16,185,129,0.28)]'
                        : 'bg-[#121735] border-cyan-400/55 shadow-[0_0_16px_rgba(34,211,238,0.22)]'
                    }`}
                  >
                    <Icon className={`w-7 h-7 sm:w-9 sm:h-9 ${card.color}`} />
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {status === 'idle' && (
          <div className="absolute inset-0 rounded-3xl bg-[#06070d]/82 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <h3 className="text-2xl font-display font-extrabold neon-text-gradient">HOLODECK MATCH</h3>
            <p className="text-xs text-slate-300 mt-2">
              Match all {cfg.pairs} glowing icon pairs with minimal moves and fast timing.
            </p>
            <Button onClick={startGame} icon={Play} size="lg" className="mt-5">
              Start Game
            </Button>
          </div>
        )}

        {status === 'won' && (
          <div className="absolute inset-0 rounded-3xl bg-[#06070d]/86 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <div className="flex items-center gap-1.5 mb-2">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-7 h-7 ${
                    n <= stars ? 'text-amber-300 fill-amber-300' : 'text-slate-600'
                  }`}
                />
              ))}
            </div>
            <h3 className="text-2xl font-display font-extrabold text-white">MATRIX CLEARED!</h3>
            <p className="text-sm text-slate-300 mt-1.5">
              Score: <span className="text-cyan-300 font-bold">{lastScore}</span> · {moves} moves · {elapsed}s
            </p>
            <Button onClick={startGame} icon={RotateCcw} size="lg" className="mt-5">
              Play Again
            </Button>
          </div>
        )}
      </div>

      {status === 'playing' && (
        <Button onClick={startGame} variant="secondary" size="sm" icon={RotateCcw}>
          Shuffle & Restart
        </Button>
      )}
    </div>
  )
}
