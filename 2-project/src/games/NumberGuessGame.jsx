import { Flame, Lock, Play, RotateCcw, Snowflake, Trophy, Unlock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../components/common/Button'

const DIFF_CFG = {
  easy: { max: 50, attempts: 9, label: 'Easy (1–50)' },
  medium: { max: 100, attempts: 8, label: 'Medium (1–100)' },
  hard: { max: 500, attempts: 10, label: 'Hard (1–500)' },
}

export function NumberGuessGame({ difficulty = 'medium', onGameComplete, bestScore = 0, playSound }) {
  const cfg = DIFF_CFG[difficulty] || DIFF_CFG.medium
  const [target, setTarget] = useState(() => Math.floor(Math.random() * cfg.max) + 1)
  const [guess, setGuess] = useState('')
  const [history, setHistory] = useState([])
  const [status, setStatus] = useState('idle') // idle | playing | won | lost
  const [lowBound, setLowBound] = useState(1)
  const [highBound, setHighBound] = useState(cfg.max)
  const [feedback, setFeedback] = useState(null)
  const [finalScore, setFinalScore] = useState(0)

  useEffect(() => {
    setTarget(Math.floor(Math.random() * cfg.max) + 1)
    setGuess('')
    setHistory([])
    setLowBound(1)
    setHighBound(cfg.max)
    setFeedback(null)
    setFinalScore(0)
    setStatus('idle')
  }, [cfg.max, cfg.attempts])

  const startGame = () => {
    setTarget(Math.floor(Math.random() * cfg.max) + 1)
    setGuess('')
    setHistory([])
    setLowBound(1)
    setHighBound(cfg.max)
    setFeedback({ text: `Vault armed. Pick a frequency between 1 and ${cfg.max}.`, tone: 'cyan' })
    setFinalScore(0)
    setStatus('playing')
    playSound?.('click')
  }

  const submitGuess = (e) => {
    e.preventDefault()
    if (status !== 'playing') return
    const num = Number.parseInt(guess, 10)
    if (Number.isNaN(num) || num < 1 || num > cfg.max) {
      setFeedback({ text: `Enter a valid number from 1 to ${cfg.max}.`, tone: 'rose' })
      playSound?.('numError')
      return
    }

    const attemptsUsed = history.length + 1
    const diff = Math.abs(num - target)
    const pct = diff / cfg.max
    const heat = pct <= 0.05 ? 'Scorching Hot!' : pct <= 0.12 ? 'Warm' : pct <= 0.25 ? 'Cool' : 'Freezing Cold'
    const hint = num < target ? 'Too Low' : num > target ? 'Too High' : 'EXACT MATCH'

    const nextHistory = [{ num, hint, heat, isHot: pct <= 0.12 }, ...history]
    setHistory(nextHistory)
    setGuess('')

    if (num === target) {
      const remaining = cfg.attempts - attemptsUsed
      const base = difficulty === 'hard' ? 500 : difficulty === 'medium' ? 350 : 250
      const score = Math.round(base + remaining * 90)
      setFinalScore(score)
      setStatus('won')
      setFeedback({ text: `Vault unlocked! The code was ${target}.`, tone: 'emerald' })
      playSound?.('numCrack')
      onGameComplete?.({
        score,
        won: true,
        durationSec: attemptsUsed * 6,
        details: `Cracked ${target} in ${attemptsUsed}/${cfg.attempts} tries`,
      })
      return
    }

    if (num < target) setLowBound((b) => Math.max(b, num + 1))
    else setHighBound((b) => Math.min(b, num - 1))

    if (attemptsUsed >= cfg.attempts) {
      setFinalScore(40)
      setStatus('lost')
      setFeedback({ text: `Vault locked out! Secret frequency was ${target}.`, tone: 'rose' })
      playSound?.('numFail')
      onGameComplete?.({
        score: 40,
        won: false,
        durationSec: attemptsUsed * 6,
        details: `Missed code ${target} (${cfg.label})`,
      })
      return
    }

    setFeedback({ text: `${hint} — ${heat}`, tone: pct <= 0.12 ? 'amber' : 'cyan' })
    playSound?.(pct <= 0.05 ? 'numHot' : pct <= 0.12 ? 'numWarm' : 'numCold')
  }

  const attemptsLeft = cfg.attempts - history.length
  const leftPct = ((lowBound - 1) / cfg.max) * 100
  const widthPct = Math.max(4, ((highBound - lowBound + 1) / cfg.max) * 100)

  return (
    <div className="flex flex-col items-center gap-5 max-w-lg mx-auto">
      {/* HUD */}
      <div className="w-full grid grid-cols-3 gap-3 text-center">
        <div className="p-3 rounded-xl bg-white/5 border border-cyan-500/30">
          <p className="text-[10px] uppercase text-slate-400">Range</p>
          <p className="text-lg font-display font-bold text-cyan-300">
            {lowBound}–{highBound}
          </p>
        </div>
        <div className="p-3 rounded-xl bg-white/5 border border-purple-500/30">
          <p className="text-[10px] uppercase text-slate-400">Tries Left</p>
          <p className="text-lg font-display font-bold text-purple-300">
            {attemptsLeft}/{cfg.attempts}
          </p>
        </div>
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
          <p className="text-[10px] uppercase text-amber-300 flex items-center justify-center gap-1">
            <Trophy className="w-3 h-3" /> Best
          </p>
          <p className="text-lg font-display font-bold text-amber-200">
            {Math.max(bestScore, finalScore)}
          </p>
        </div>
      </div>

      {/* Vault Panel */}
      <div className="w-full glass-panel rounded-3xl p-6 border border-purple-500/30 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-purple-600/30 to-cyan-500/25 border border-cyan-400/40 flex items-center justify-center">
          {status === 'won' ? (
            <Unlock className="w-8 h-8 text-emerald-300" />
          ) : (
            <Lock className="w-8 h-8 text-cyan-300" />
          )}
        </div>

        {/* Visual Range Bar */}
        <div>
          <div className="flex justify-between text-[10px] text-slate-500 mb-1">
            <span>1</span>
            <span>Active Probability Window</span>
            <span>{cfg.max}</span>
          </div>
          <div className="relative h-3 rounded-full bg-white/8 overflow-hidden">
            <div
              className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-400 transition-all duration-300"
              style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
            />
          </div>
        </div>

        {status === 'idle' && (
          <div className="space-y-4 py-2">
            <h3 className="text-2xl font-display font-extrabold neon-text-gradient">CIPHER VAULT</h3>
            <p className="text-xs text-slate-400">
              {cfg.label}. Read Hot/Cold signals to pinpoint the hidden frequency in {cfg.attempts} tries.
            </p>
            <Button onClick={startGame} icon={Play} size="lg">
              Arm Vault
            </Button>
          </div>
        )}

        {status === 'playing' && (
          <>
            {feedback && (
              <div
                className={`px-4 py-2.5 rounded-xl text-sm font-heading font-semibold border ${
                  feedback.tone === 'amber'
                    ? 'bg-amber-500/15 text-amber-300 border-amber-400/35'
                    : feedback.tone === 'rose'
                      ? 'bg-rose-500/15 text-rose-300 border-rose-400/35'
                      : 'bg-cyan-500/15 text-cyan-200 border-cyan-400/35'
                }`}
              >
                {feedback.text}
              </div>
            )}
            <form onSubmit={submitGuess} className="flex gap-2.5">
              <input
                type="number"
                min="1"
                max={cfg.max}
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                placeholder={`Enter ${lowBound}–${highBound}`}
                className="flex-1 px-4 py-3 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-white text-center font-display text-lg"
                autoFocus
              />
              <Button type="submit" size="md">
                Crack
              </Button>
            </form>
          </>
        )}

        {(status === 'won' || status === 'lost') && (
          <div className="space-y-3 py-2">
            <h3
              className={`text-2xl font-display font-extrabold ${
                status === 'won' ? 'text-emerald-300' : 'text-rose-400'
              }`}
            >
              {status === 'won' ? 'VAULT CRACKED!' : 'ACCESS DENIED'}
            </h3>
            <p className="text-sm text-slate-300">
              Secret Code: <span className="font-display font-bold text-cyan-300">{target}</span> · Score:{' '}
              <span className="font-display font-bold text-amber-300">{finalScore}</span>
            </p>
            <Button onClick={startGame} icon={RotateCcw} size="lg">
              Crack New Vault
            </Button>
          </div>
        )}
      </div>

      {/* History Chips */}
      {history.length > 0 && (
        <div className="w-full space-y-2">
          <p className="text-[11px] uppercase tracking-widest text-slate-400">Attempt Log</p>
          <div className="flex flex-wrap gap-2">
            {history.map((h, i) => (
              <div
                key={i}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs border ${
                  h.num === target
                    ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                    : h.isHot
                      ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
                      : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                {h.isHot ? <Flame className="w-3 h-3" /> : <Snowflake className="w-3 h-3 text-cyan-400" />}
                <span className="font-display font-bold">{h.num}</span>
                <span className="text-[10px] opacity-80">{h.hint}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
