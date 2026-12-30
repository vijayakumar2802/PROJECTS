import { CheckCircle2, Delete, Lightbulb, Play, RotateCcw, Shuffle, Trophy } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '../components/common/Button'

const WORD_BANK = {
  easy: [
    { word: 'PIXEL', clue: 'Smallest glowing dot on a gaming display' },
    { word: 'LASER', clue: 'Focused beam of cybernetic light' },
    { word: 'ARENA', clue: 'Where competitive players battle' },
    { word: 'QUEST', clue: 'A mission or adventure goal' },
    { word: 'LEVEL', clue: 'Stage or player progression tier' },
    { word: 'SCORE', clue: 'Points earned during gameplay' },
    { word: 'TURBO', clue: 'High-speed boost mode' },
    { word: 'CYBER', clue: 'Prefix for futuristic digital worlds' },
  ],
  medium: [
    { word: 'ARCADE', clue: 'Classic hub filled with fast-paced machines' },
    { word: 'PORTAL', clue: 'Glowing gateway between dimensions' },
    { word: 'MATRIX', clue: 'Interconnected grid of digital data' },
    { word: 'VECTOR', clue: 'Directional coordinate used in 2D/3D graphics' },
    { word: 'SHIELD', clue: 'Protective energy barrier' },
    { word: 'COMBO', clue: 'Chained sequence of successful moves' },
    { word: 'NEURAL', clue: 'Related to brain or AI networks' },
    { word: 'CURSOR', clue: 'Pointer icon controlled on screen' },
  ],
  hard: [
    { word: 'PHANTOM', clue: 'Stealthy spectral cyber operative' },
    { word: 'QUANTUM', clue: 'Subatomic tech powering future rigs' },
    { word: 'VANGUARD', clue: 'Frontline elite squad in esports' },
    { word: 'HOLOGRAM', clue: 'Three-dimensional light projection' },
    { word: 'SYNAPSE', clue: 'Signal bridge inside neural circuits' },
    { word: 'OVERCLOCK', clue: 'Pushing processor speeds past factory limits' },
    { word: 'ECLIPSE', clue: 'Shadow event across cosmic arenas' },
    { word: 'PROTOCOL', clue: 'Set of digital communication rules' },
  ],
}

const TOTAL_ROUNDS = 5

function scrambleWord(word) {
  const arr = word.split('').map((ch, idx) => ({ id: `${ch}_${idx}_${Math.random()}`, ch }))
  for (let pass = 0; pass < 4; pass += 1) {
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    if (arr.map((a) => a.ch).join('') !== word) break
  }
  return arr
}

export function WordPuzzleGame({ difficulty = 'medium', onGameComplete, bestScore = 0, playSound }) {
  const pool = WORD_BANK[difficulty] || WORD_BANK.medium
  const [status, setStatus] = useState('idle') // idle | playing | finished
  const [deck, setDeck] = useState([])
  const [roundIdx, setRoundIdx] = useState(0)
  const [tiles, setTiles] = useState([])
  const [selectedIds, setSelectedIds] = useState([])
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [timeLeft, setTimeLeft] = useState(35)
  const [solvedFeedback, setSolvedFeedback] = useState(false)
  const [hintUsed, setHintUsed] = useState(false)
  const [errorShake, setErrorShake] = useState(false)

  const currentItem = deck[roundIdx] || pool[0]

  const loadWord = useCallback((item) => {
    setTiles(scrambleWord(item.word))
    setSelectedIds([])
    setTimeLeft(difficulty === 'hard' ? 28 : difficulty === 'medium' ? 35 : 42)
    setSolvedFeedback(false)
    setHintUsed(false)
    setErrorShake(false)
  }, [difficulty])

  const startGame = useCallback(() => {
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, TOTAL_ROUNDS)
    setDeck(shuffled)
    setRoundIdx(0)
    setScore(0)
    setStreak(0)
    loadWord(shuffled[0])
    setStatus('playing')
    playSound?.('click')
  }, [loadWord, playSound, pool])

  const advanceRound = useCallback(
    (nextScore, nextStreak) => {
      if (roundIdx + 1 >= TOTAL_ROUNDS) {
        setStatus('finished')
        playSound?.('wordComplete')
        onGameComplete?.({
          score: nextScore,
          won: nextScore >= 250,
          durationSec: TOTAL_ROUNDS * 18,
          details: `Completed ${TOTAL_ROUNDS}-word matrix · Max streak ${nextStreak}`,
        })
      } else {
        const nextIdx = roundIdx + 1
        setRoundIdx(nextIdx)
        loadWord(deck[nextIdx])
      }
    },
    [deck, loadWord, onGameComplete, playSound, roundIdx]
  )

  useEffect(() => {
    if (status !== 'playing' || solvedFeedback) return undefined
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setStreak(0)
          playSound?.('wordWrong')
          setTimeout(() => advanceRound(score, 0), 250)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [advanceRound, playSound, score, solvedFeedback, status])

  const builtWord = selectedIds
    .map((id) => tiles.find((t) => t.id === id)?.ch || '')
    .join('')

  const handleCheckWord = useCallback(
    (candidateIds) => {
      const attempt = candidateIds.map((id) => tiles.find((t) => t.id === id)?.ch || '').join('')
      if (attempt.length !== currentItem.word.length) return

      if (attempt === currentItem.word) {
        const base = difficulty === 'hard' ? 180 : difficulty === 'medium' ? 140 : 100
        const timeBonus = timeLeft * 4
        const hintPenalty = hintUsed ? 35 : 0
        const nextStreak = streak + 1
        const gain = Math.max(40, base + timeBonus - hintPenalty + nextStreak * 15)
        const nextScore = score + gain
        setScore(nextScore)
        setStreak(nextStreak)
        setSolvedFeedback(true)
        playSound?.('wordCorrect')
        setTimeout(() => advanceRound(nextScore, nextStreak), 850)
      } else {
        setErrorShake(true)
        playSound?.('wordWrong')
        setTimeout(() => {
          setErrorShake(false)
          setSelectedIds([])
        }, 480)
      }
    },
    [advanceRound, currentItem.word, difficulty, hintUsed, playSound, score, streak, tiles, timeLeft]
  )

  const handleTileClick = (id) => {
    if (status !== 'playing' || solvedFeedback || selectedIds.includes(id)) return
    playSound?.('wordTap')
    const next = [...selectedIds, id]
    setSelectedIds(next)
    if (next.length === currentItem.word.length) {
      handleCheckWord(next)
    }
  }

  const handleBackspace = () => {
    if (selectedIds.length === 0 || solvedFeedback) return
    playSound?.('wordUndo')
    setSelectedIds((prev) => prev.slice(0, -1))
  }

  const handleReshuffle = () => {
    setTiles((prev) => [...prev].sort(() => Math.random() - 0.5))
    playSound?.('wordShuffle')
  }

  const handleHint = () => {
    if (hintUsed || solvedFeedback) return
    const nextPos = selectedIds.length
    const neededChar = currentItem.word[nextPos]
    const match = tiles.find((t) => t.ch === neededChar && !selectedIds.includes(t.id))
    if (match) {
      setHintUsed(true)
      playSound?.('wordHint')
      handleTileClick(match.id)
    }
  }

  return (
    <div className="flex flex-col items-center gap-5 max-w-xl mx-auto">
      {/* HUD */}
      <div className="w-full grid grid-cols-4 gap-2.5 text-center">
        <div className="p-2.5 rounded-xl bg-white/5 border border-purple-500/30">
          <p className="text-[10px] uppercase text-slate-400">Word</p>
          <p className="text-lg font-display font-bold text-purple-300">
            {status === 'idle' ? 0 : roundIdx + 1}/{TOTAL_ROUNDS}
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-white/5 border border-cyan-500/30">
          <p className="text-[10px] uppercase text-slate-400">Timer</p>
          <p
            className={`text-lg font-display font-bold ${
              timeLeft <= 8 ? 'text-rose-400 animate-pulse' : 'text-cyan-300'
            }`}
          >
            {timeLeft}s
          </p>
        </div>
        <div className="p-2.5 rounded-xl bg-white/5 border border-blue-500/30">
          <p className="text-[10px] uppercase text-slate-400">Score</p>
          <p className="text-lg font-display font-bold text-blue-300">{score}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
          <p className="text-[10px] uppercase text-amber-300 flex items-center justify-center gap-0.5">
            <Trophy className="w-2.5 h-2.5" /> Best
          </p>
          <p className="text-lg font-display font-bold text-amber-200">
            {Math.max(bestScore, score)}
          </p>
        </div>
      </div>

      {/* Main Arena */}
      <div className="relative w-full glass-panel rounded-3xl p-6 border border-purple-500/35 text-center space-y-5">
        {status === 'playing' && (
          <>
            <div>
              <p className="text-[11px] uppercase tracking-widest text-cyan-300 font-semibold">
                Clue {streak > 1 ? `· ${streak}× Streak` : ''}
              </p>
              <p className="text-sm sm:text-base text-slate-200 mt-1">{currentItem.clue}</p>
            </div>

            {/* Answer slots */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {currentItem.word.split('').map((_, idx) => {
                const ch = builtWord[idx] || ''
                return (
                  <div
                    key={idx}
                    className={`w-11 h-12 sm:w-12 sm:h-14 rounded-xl border-2 flex items-center justify-center font-display font-bold text-xl transition-all ${
                      solvedFeedback
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.4)]'
                        : errorShake
                          ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                          : ch
                            ? 'bg-purple-500/20 border-purple-400 text-white'
                            : 'bg-[#090d1c] border-white/15 text-slate-600'
                    }`}
                  >
                    {ch}
                  </div>
                )
              })}
            </div>

            {/* Scrambled tiles */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {tiles.map((t) => {
                const used = selectedIds.includes(t.id)
                return (
                  <button
                    key={t.id}
                    disabled={used || solvedFeedback}
                    onClick={() => handleTileClick(t.id)}
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl font-display font-bold text-lg border transition-all cursor-pointer ${
                      used
                        ? 'bg-white/[0.02] border-white/5 text-slate-700 cursor-default'
                        : 'bg-gradient-to-br from-purple-600/35 to-cyan-500/25 border-cyan-400/45 text-cyan-100 hover:-translate-y-1 hover:border-purple-300'
                    }`}
                  >
                    {t.ch}
                  </button>
                )
              })}
            </div>

            {/* Utility buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <Button variant="secondary" size="sm" icon={Delete} onClick={handleBackspace}>
                Undo Letter
              </Button>
              <Button variant="secondary" size="sm" icon={Shuffle} onClick={handleReshuffle}>
                Shuffle
              </Button>
              <Button
                variant="cyan"
                size="sm"
                icon={Lightbulb}
                disabled={hintUsed}
                onClick={handleHint}
              >
                {hintUsed ? 'Hint Used' : 'Hint (-35)'}
              </Button>
            </div>
          </>
        )}

        {status === 'idle' && (
          <div className="py-8 space-y-4">
            <h3 className="text-2xl font-display font-extrabold neon-text-gradient">NEURAL SCRAMBLE</h3>
            <p className="text-xs text-slate-300 max-w-sm mx-auto">
              Decode {TOTAL_ROUNDS} scrambled gaming & cyber-tech terms before the timer runs out.
            </p>
            <Button onClick={startGame} icon={Play} size="lg">
              Start Word Blitz
            </Button>
          </div>
        )}

        {status === 'finished' && (
          <div className="py-8 space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-300 mx-auto" />
            <h3 className="text-2xl font-display font-extrabold text-white">MATRIX DECODED!</h3>
            <p className="text-sm text-slate-300">
              Final Score: <span className="text-cyan-300 font-bold">{score}</span> · Best:{' '}
              <span className="text-amber-300 font-bold">{Math.max(bestScore, score)}</span>
            </p>
            <Button onClick={startGame} icon={RotateCcw} size="lg">
              Play Again
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
