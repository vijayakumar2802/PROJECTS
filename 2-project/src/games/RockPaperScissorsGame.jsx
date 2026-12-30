import { motion } from 'framer-motion'
import { Hand, Play, RotateCcw, Scissors, Shield, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../components/common/Button'

const CHOICES = [
  { id: 'rock', label: 'Rock', Icon: Shield, color: 'from-purple-600/35 to-indigo-600/25 border-purple-400/50 text-purple-200' },
  { id: 'paper', label: 'Paper', Icon: Hand, color: 'from-cyan-600/35 to-blue-600/25 border-cyan-400/50 text-cyan-200' },
  { id: 'scissors', label: 'Scissors', Icon: Scissors, color: 'from-fuchsia-600/35 to-purple-600/25 border-fuchsia-400/50 text-fuchsia-200' },
]

const BEATS = {
  rock: 'scissors',
  paper: 'rock',
  scissors: 'paper',
}

const COUNTERS = {
  rock: 'paper',
  paper: 'scissors',
  scissors: 'rock',
}

export function RockPaperScissorsGame({ difficulty = 'medium', onGameComplete, bestScore = 0, playSound }) {
  const [matchMode, setMatchMode] = useState('bo5') // bo5 | endless
  const [started, setStarted] = useState(false)
  const [playerChoice, setPlayerChoice] = useState(null)
  const [aiChoice, setAiChoice] = useState(null)
  const [outcome, setOutcome] = useState(null) // win | lose | draw
  const [stats, setStats] = useState({ wins: 0, losses: 0, draws: 0, streak: 0, score: 0 })
  const [matchOver, setMatchOver] = useState(false)
  const [recentMoves, setRecentMoves] = useState([])

  const pickAiMove = (playerMove) => {
    const ids = ['rock', 'paper', 'scissors']
    if (difficulty === 'easy') {
      if (Math.random() < 0.3) return BEATS[playerMove] // lets player win more often
      return ids[Math.floor(Math.random() * 3)]
    }
    if (difficulty === 'hard' && recentMoves.length >= 2) {
      // Adaptive AI reads most frequent recent player move
      const freq = { rock: 0, paper: 0, scissors: 0 }
      recentMoves.slice(-5).forEach((m) => {
        freq[m] += 1
      })
      const predicted = Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0]
      if (Math.random() < 0.65) return COUNTERS[predicted]
    }
    return ids[Math.floor(Math.random() * 3)]
  }

  const startMatch = () => {
    setStarted(true)
    setMatchOver(false)
    setPlayerChoice(null)
    setAiChoice(null)
    setOutcome(null)
    setRecentMoves([])
    setStats({ wins: 0, losses: 0, draws: 0, streak: 0, score: 0 })
    playSound?.('click')
  }

  const playRound = (choiceId) => {
    if (!started || matchOver) return
    playSound?.('rpsSelect')
    const ai = pickAiMove(choiceId)
    setRecentMoves((prev) => [...prev.slice(-8), choiceId])
    setPlayerChoice(choiceId)
    setAiChoice(ai)

    let res = 'draw'
    if (choiceId === ai) res = 'draw'
    else if (BEATS[choiceId] === ai) res = 'win'
    else res = 'lose'

    setOutcome(res)

    setStats((prev) => {
      const nextStreak = res === 'win' ? prev.streak + 1 : 0
      const gain =
        res === 'win'
          ? (difficulty === 'hard' ? 60 : difficulty === 'medium' ? 45 : 30) + nextStreak * 10
          : res === 'draw'
            ? 15
            : 0
      const next = {
        wins: prev.wins + (res === 'win' ? 1 : 0),
        losses: prev.losses + (res === 'lose' ? 1 : 0),
        draws: prev.draws + (res === 'draw' ? 1 : 0),
        streak: nextStreak,
        score: prev.score + gain,
      }

      if (res === 'win') playSound?.('rpsWin')
      else if (res === 'lose') playSound?.('rpsLose')
      else playSound?.('rpsDraw')

      if (matchMode === 'bo5' && (next.wins >= 3 || next.losses >= 3)) {
        setMatchOver(true)
        const didWin = next.wins >= 3
        if (didWin) playSound?.('win')
        onGameComplete?.({
          score: next.score,
          won: didWin,
          durationSec: 25,
          details: `Best of 5 (${next.wins}-${next.losses}) · ${difficulty}`,
        })
      } else if (matchMode === 'endless' && res === 'lose' && prev.score > 0) {
        onGameComplete?.({
          score: next.score,
          won: next.wins >= 3,
          durationSec: 30,
          details: `Endless Streak ${prev.streak} · ${difficulty}`,
        })
      }

      return next
    })
  }

  const pObj = CHOICES.find((c) => c.id === playerChoice)
  const aObj = CHOICES.find((c) => c.id === aiChoice)

  return (
    <div className="flex flex-col items-center gap-6 max-w-lg mx-auto">
      {/* Mode tabs */}
      <div className="w-full grid grid-cols-2 gap-2 p-1 rounded-2xl bg-white/5 border border-white/10">
        <button
          onClick={() => {
            setMatchMode('bo5')
            if (started) startMatch()
          }}
          className={`py-2 rounded-xl text-xs font-heading font-semibold cursor-pointer transition-all ${
            matchMode === 'bo5'
              ? 'bg-purple-500/25 text-white border border-purple-400/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Best of 5 Series
        </button>
        <button
          onClick={() => {
            setMatchMode('endless')
            if (started) startMatch()
          }}
          className={`py-2 rounded-xl text-xs font-heading font-semibold cursor-pointer transition-all ${
            matchMode === 'endless'
              ? 'bg-cyan-500/20 text-white border border-cyan-400/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Endless Streak
        </button>
      </div>

      {/* Stats Row */}
      <div className="w-full grid grid-cols-4 gap-2 text-center">
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
          <p className="text-[10px] text-emerald-300 uppercase">Wins</p>
          <p className="text-lg font-display font-bold text-white">{stats.wins}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30">
          <p className="text-[10px] text-rose-300 uppercase">Losses</p>
          <p className="text-lg font-display font-bold text-white">{stats.losses}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
          <p className="text-[10px] text-cyan-300 uppercase">Score</p>
          <p className="text-lg font-display font-bold text-cyan-200">{stats.score}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
          <p className="text-[10px] text-amber-300 uppercase flex items-center justify-center gap-0.5">
            <Trophy className="w-2.5 h-2.5" /> Best
          </p>
          <p className="text-lg font-display font-bold text-amber-200">
            {Math.max(bestScore, stats.score)}
          </p>
        </div>
      </div>

      {/* Clash Arena */}
      <div className="relative w-full glass-panel rounded-3xl p-6 border border-purple-500/30">
        <div className="grid grid-cols-3 items-center gap-3 text-center">
          <div className="flex flex-col items-center gap-2">
            <p className="text-[11px] uppercase tracking-widest text-purple-300 font-semibold">You</p>
            <motion.div
              key={`p-${playerChoice}-${stats.wins}-${stats.losses}-${stats.draws}`}
              initial={{ scale: 0.7, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br border flex items-center justify-center ${
                pObj ? pObj.color : 'from-white/5 to-white/[0.02] border-white/10 text-slate-600'
              }`}
            >
              {pObj ? <pObj.Icon className="w-10 h-10" /> : <span className="text-2xl font-display">?</span>}
            </motion.div>
            <span className="text-xs text-slate-300">{pObj ? pObj.label : 'Choose'}</span>
          </div>

          <div className="flex flex-col items-center justify-center">
            <span className="text-xl font-display font-black neon-text-gradient">VS</span>
            {outcome && (
              <span
                className={`mt-2 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                  outcome === 'win'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                    : outcome === 'lose'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                }`}
              >
                {outcome === 'win' ? 'Victory!' : outcome === 'lose' ? 'Defeat' : 'Draw'}
              </span>
            )}
            {stats.streak >= 2 && (
              <span className="text-[10px] text-cyan-300 mt-1.5 font-semibold">
                {stats.streak}× Streak!
              </span>
            )}
          </div>

          <div className="flex flex-col items-center gap-2">
            <p className="text-[11px] uppercase tracking-widest text-cyan-300 font-semibold">AI Core</p>
            <motion.div
              key={`a-${aiChoice}-${stats.wins}-${stats.losses}-${stats.draws}`}
              initial={{ scale: 0.7, rotate: 10 }}
              animate={{ scale: 1, rotate: 0 }}
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br border flex items-center justify-center ${
                aObj ? aObj.color : 'from-white/5 to-white/[0.02] border-white/10 text-slate-600'
              }`}
            >
              {aObj ? <aObj.Icon className="w-10 h-10" /> : <span className="text-2xl font-display">?</span>}
            </motion.div>
            <span className="text-xs text-slate-300">{aObj ? aObj.label : 'Waiting'}</span>
          </div>
        </div>

        {!started && (
          <div className="absolute inset-0 rounded-3xl bg-[#06070d]/82 backdrop-blur-sm flex flex-col items-center justify-center gap-3 p-6 text-center">
            <h3 className="text-xl font-display font-extrabold neon-text-gradient">RELIC CLASH</h3>
            <p className="text-xs text-slate-300">
              {matchMode === 'bo5' ? 'First to 3 wins claims the series.' : 'Build the highest endless win streak.'}
            </p>
            <Button onClick={startMatch} icon={Play} size="lg">
              Start Duel
            </Button>
          </div>
        )}

        {matchOver && (
          <div className="absolute inset-0 rounded-3xl bg-[#06070d]/86 backdrop-blur-sm flex flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-xs uppercase tracking-widest text-cyan-300">Series Complete</p>
            <h3 className="text-2xl font-display font-extrabold text-white">
              {stats.wins >= 3 ? 'VICTORY ACHIEVED!' : 'CORE DEFEATED'}
            </h3>
            <p className="text-sm text-slate-300">
              Final Score: <span className="text-cyan-300 font-bold">{stats.score}</span> ({stats.wins}-{stats.losses})
            </p>
            <Button onClick={startMatch} icon={RotateCcw} size="lg">
              Play Again
            </Button>
          </div>
        )}
      </div>

      {/* Choice buttons */}
      <div className="w-full grid grid-cols-3 gap-3">
        {CHOICES.map((c) => (
          <motion.button
            key={c.id}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.96 }}
            disabled={!started || matchOver}
            onClick={() => playRound(c.id)}
            className={`p-4 rounded-2xl bg-gradient-to-br border flex flex-col items-center gap-2 cursor-pointer transition-all disabled:opacity-45 disabled:cursor-not-allowed ${c.color}`}
          >
            <c.Icon className="w-7 h-7" />
            <span className="text-xs font-display font-bold tracking-wider uppercase">{c.label}</span>
          </motion.button>
        ))}
      </div>

      {started && (
        <Button onClick={startMatch} variant="secondary" size="sm" icon={RotateCcw}>
          Restart Match
        </Button>
      )}
    </div>
  )
}
