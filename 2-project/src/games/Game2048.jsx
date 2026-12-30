import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Play, RotateCcw, Trophy, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '../components/common/Button'

const DIFF_CFG = {
  easy: { size: 5, spawns: 1, label: 'Easy (5×5 Grid)' },
  medium: { size: 4, spawns: 1, label: 'Medium (4×4 Classic)' },
  hard: { size: 4, spawns: 2, label: 'Hard (Twin Spawn)' },
}

const TILE_STYLES = {
  2: 'bg-slate-800/90 text-slate-100 border-slate-600/40',
  4: 'bg-indigo-950/90 text-blue-200 border-blue-500/40',
  8: 'bg-blue-700/85 text-white border-blue-400/55 shadow-[0_0_14px_rgba(59,130,246,0.3)]',
  16: 'bg-cyan-700/85 text-cyan-50 border-cyan-400/60 shadow-[0_0_16px_rgba(6,182,212,0.35)]',
  32: 'bg-purple-700/90 text-purple-50 border-purple-400/65 shadow-[0_0_18px_rgba(168,85,247,0.4)]',
  64: 'bg-fuchsia-700/90 text-white border-fuchsia-400/70 shadow-[0_0_20px_rgba(217,70,239,0.45)]',
  128: 'bg-gradient-to-br from-blue-500 to-purple-600 text-white border-cyan-300/60 shadow-[0_0_22px_rgba(96,165,250,0.45)]',
  256: 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white border-cyan-200/70 shadow-[0_0_24px_rgba(34,211,238,0.5)]',
  512: 'bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white border-fuchsia-200/75 shadow-[0_0_26px_rgba(192,132,252,0.55)]',
  1024: 'bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 text-white border-white/70 shadow-[0_0_28px_rgba(34,211,238,0.65)]',
  2048: 'bg-gradient-to-br from-amber-400 via-fuchsia-500 to-cyan-400 text-slate-950 font-black border-white shadow-[0_0_32px_rgba(251,191,36,0.75)]',
}

function emptyBoard(size) {
  return Array.from({ length: size }, () => Array(size).fill(0))
}

function cloneBoard(board) {
  return board.map((row) => [...row])
}

function addRandomTile(board) {
  const empty = []
  for (let r = 0; r < board.length; r += 1) {
    for (let c = 0; c < board.length; c += 1) {
      if (board[r][c] === 0) empty.push([r, c])
    }
  }
  if (empty.length === 0) return board
  const [r, c] = empty[Math.floor(Math.random() * empty.length)]
  board[r][c] = Math.random() < 0.88 ? 2 : 4
  return board
}

function slideRowLeft(row) {
  const nonZero = row.filter((v) => v !== 0)
  const merged = []
  let gained = 0
  for (let i = 0; i < nonZero.length; i += 1) {
    if (i < nonZero.length - 1 && nonZero[i] === nonZero[i + 1]) {
      const val = nonZero[i] * 2
      merged.push(val)
      gained += val
      i += 1
    } else {
      merged.push(nonZero[i])
    }
  }
  while (merged.length < row.length) merged.push(0)
  return { row: merged, gained }
}

function rotateCW(board) {
  const n = board.length
  const next = emptyBoard(n)
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      next[c][n - 1 - r] = board[r][c]
    }
  }
  return next
}

function moveBoard(board, dir) {
  const rotations = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3
  let working = cloneBoard(board)
  for (let i = 0; i < rotations; i += 1) working = rotateCW(working)

  let totalGain = 0
  let moved = false
  const next = working.map((row) => {
    const res = slideRowLeft(row)
    totalGain += res.gained
    if (res.row.some((v, idx) => v !== row[idx])) moved = true
    return res.row
  })

  let restored = next
  for (let i = 0; i < (4 - rotations) % 4; i += 1) restored = rotateCW(restored)

  return { board: restored, gained: totalGain, moved }
}

function hasMoves(board) {
  const n = board.length
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (board[r][c] === 0) return true
      if (c < n - 1 && board[r][c] === board[r][c + 1]) return true
      if (r < n - 1 && board[r][c] === board[r + 1][c]) return true
    }
  }
  return false
}

export function Game2048({ difficulty = 'medium', onGameComplete, bestScore = 0, playSound }) {
  const cfg = DIFF_CFG[difficulty] || DIFF_CFG.medium
  const [board, setBoard] = useState(() => addRandomTile(addRandomTile(emptyBoard(cfg.size))))
  const [prevSnapshot, setPrevSnapshot] = useState(null)
  const [score, setScore] = useState(0)
  const [status, setStatus] = useState('idle') // idle | playing | gameover | won
  const [keepPlayingAfterWin, setKeepPlayingAfterWin] = useState(false)
  const [sessionBest, setSessionBest] = useState(bestScore)
  const touchStartRef = useRef(null)
  const startTimeRef = useRef(0)
  const reportedRef = useRef(false)

  useEffect(() => {
    setSessionBest((prev) => Math.max(prev, bestScore))
  }, [bestScore])

  const startGame = useCallback(() => {
    const fresh = emptyBoard(cfg.size)
    addRandomTile(fresh)
    addRandomTile(fresh)
    setBoard(fresh)
    setPrevSnapshot(null)
    setScore(0)
    setKeepPlayingAfterWin(false)
    reportedRef.current = false
    startTimeRef.current = Date.now()
    setStatus('playing')
    playSound?.('click')
  }, [cfg.size, playSound])

  useEffect(() => {
    const fresh = emptyBoard(cfg.size)
    addRandomTile(fresh)
    addRandomTile(fresh)
    setBoard(fresh)
    setPrevSnapshot(null)
    setScore(0)
    setStatus('idle')
  }, [cfg.size])

  const executeMove = useCallback(
    (dir) => {
      if (status !== 'playing') return
      const res = moveBoard(board, dir)
      if (!res.moved) return

      setPrevSnapshot({ board: cloneBoard(board), score })
      let updated = res.board
      for (let i = 0; i < cfg.spawns; i += 1) {
        updated = addRandomTile(updated)
      }

      const nextScore = score + res.gained
      setBoard(updated)
      setScore(nextScore)
      setSessionBest((b) => Math.max(b, nextScore))
      if (res.gained >= 128) playSound?.('g2048HighMerge')
      else if (res.gained > 0) playSound?.('g2048Merge')
      else playSound?.('g2048Slide')

      const maxTile = Math.max(...updated.flat())
      if (maxTile >= 2048 && !keepPlayingAfterWin) {
        setStatus('won')
        playSound?.('g2048Win')
        if (!reportedRef.current) {
          reportedRef.current = true
          onGameComplete?.({
            score: nextScore,
            won: true,
            durationSec: (Date.now() - startTimeRef.current) / 1000,
            details: `Reached 2048! (${cfg.label})`,
          })
        }
        return
      }

      if (!hasMoves(updated)) {
        setStatus('gameover')
        playSound?.('g2048Over')
        if (!reportedRef.current) {
          reportedRef.current = true
          onGameComplete?.({
            score: nextScore,
            won: maxTile >= 512,
            durationSec: (Date.now() - startTimeRef.current) / 1000,
            details: `Max tile ${maxTile} · ${cfg.label}`,
          })
        }
      }
    },
    [board, cfg.label, cfg.spawns, keepPlayingAfterWin, onGameComplete, playSound, score, status]
  )

  useEffect(() => {
    const onKey = (e) => {
      if (status !== 'playing') return
      const map = {
        ArrowLeft: 'left',
        a: 'left',
        ArrowRight: 'right',
        d: 'right',
        ArrowUp: 'up',
        w: 'up',
        ArrowDown: 'down',
        s: 'down',
      }
      const dir = map[e.key] || map[e.key.toLowerCase()]
      if (dir) {
        e.preventDefault()
        executeMove(dir)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [executeMove, status])

  const handleUndo = () => {
    if (!prevSnapshot || status !== 'playing') return
    setBoard(prevSnapshot.board)
    setScore(prevSnapshot.score)
    setPrevSnapshot(null)
    playSound?.('g2048Undo')
  }

  const handleTouchStart = (e) => {
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current) return
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y
    touchStartRef.current = null
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return
    if (Math.abs(dx) > Math.abs(dy)) executeMove(dx > 0 ? 'right' : 'left')
    else executeMove(dy > 0 ? 'down' : 'up')
  }

  const gridCols = cfg.size === 5 ? 'grid-cols-5' : 'grid-cols-4'

  return (
    <div className="flex flex-col items-center gap-5 max-w-md mx-auto">
      {/* HUD */}
      <div className="w-full flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="px-4 py-2 rounded-xl bg-white/5 border border-cyan-500/30">
            <p className="text-[10px] uppercase text-slate-400">Score</p>
            <p className="text-xl font-display font-bold text-cyan-300 leading-none mt-0.5">{score}</p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30">
            <p className="text-[10px] uppercase text-amber-300 flex items-center gap-1">
              <Trophy className="w-3 h-3" /> Best
            </p>
            <p className="text-xl font-display font-bold text-amber-200 leading-none mt-0.5">
              {Math.max(sessionBest, score)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={Undo2}
            disabled={!prevSnapshot || status !== 'playing'}
            onClick={handleUndo}
          >
            Undo
          </Button>
          <Button variant="secondary" size="sm" icon={RotateCcw} onClick={startGame}>
            New
          </Button>
        </div>
      </div>

      {/* Board */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full aspect-square p-3 rounded-3xl glass-panel border border-purple-500/35 select-none touch-none"
      >
        <div className={`grid ${gridCols} gap-2.5 w-full h-full`}>
          {board.flat().map((val, idx) => (
            <div
              key={idx}
              className={`rounded-2xl border flex items-center justify-center font-display font-extrabold transition-all duration-150 ${
                cfg.size === 5
                  ? val >= 1024
                    ? 'text-base sm:text-lg'
                    : 'text-lg sm:text-xl'
                  : val >= 1024
                    ? 'text-xl sm:text-2xl'
                    : 'text-2xl sm:text-3xl'
              } ${
                val === 0
                  ? 'bg-[#090d1b]/85 border-white/5'
                  : TILE_STYLES[val] || TILE_STYLES[2048]
              }`}
            >
              {val > 0 ? val : ''}
            </div>
          ))}
        </div>

        {status === 'idle' && (
          <div className="absolute inset-0 rounded-3xl bg-[#06070d]/82 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <h3 className="text-3xl font-display font-extrabold neon-text-gradient">2048 FUSION</h3>
            <p className="text-xs text-slate-300 mt-2">{cfg.label}. Arrow keys, WASD, or swipe to merge tiles.</p>
            <Button onClick={startGame} icon={Play} size="lg" className="mt-5">
              Start Game
            </Button>
          </div>
        )}

        {status === 'won' && (
          <div className="absolute inset-0 rounded-3xl bg-[#06070d]/84 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center gap-3">
            <h3 className="text-3xl font-display font-extrabold text-amber-300">2048 REACHED!</h3>
            <p className="text-sm text-slate-300">Score: {score}</p>
            <div className="flex gap-2.5 mt-2">
              <Button
                onClick={() => {
                  setKeepPlayingAfterWin(true)
                  setStatus('playing')
                }}
                icon={Play}
              >
                Keep Going
              </Button>
              <Button onClick={startGame} variant="secondary" icon={RotateCcw}>
                Restart
              </Button>
            </div>
          </div>
        )}

        {status === 'gameover' && (
          <div className="absolute inset-0 rounded-3xl bg-[#06070d]/86 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <p className="text-xs uppercase tracking-widest text-rose-400">No Moves Left</p>
            <h3 className="text-3xl font-display font-extrabold text-white mt-1">GAME OVER</h3>
            <p className="text-sm text-slate-300 mt-2">
              Score: <span className="text-cyan-300 font-bold">{score}</span> · Max Tile:{' '}
              <span className="text-purple-300 font-bold">{Math.max(...board.flat())}</span>
            </p>
            <Button onClick={startGame} icon={RotateCcw} size="lg" className="mt-5">
              Try Again
            </Button>
          </div>
        )}
      </div>

      {/* Direction controls for mouse/touch */}
      <div className="grid grid-cols-3 gap-2">
        <div />
        <button
          onClick={() => executeMove('up')}
          className="w-11 h-11 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 flex items-center justify-center text-cyan-300 cursor-pointer"
          aria-label="Slide Up"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />
        <button
          onClick={() => executeMove('left')}
          className="w-11 h-11 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 flex items-center justify-center text-cyan-300 cursor-pointer"
          aria-label="Slide Left"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => executeMove('down')}
          className="w-11 h-11 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 flex items-center justify-center text-cyan-300 cursor-pointer"
          aria-label="Slide Down"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <button
          onClick={() => executeMove('right')}
          className="w-11 h-11 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 flex items-center justify-center text-cyan-300 cursor-pointer"
          aria-label="Slide Right"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}
