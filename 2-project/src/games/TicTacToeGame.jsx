import { motion } from 'framer-motion'
import { Bot, Play, RotateCcw, Trophy, Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '../components/common/Button'

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function calculateWinner(board) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] }
    }
  }
  return { winner: null, line: [] }
}

function minimax(board, isMaximizing) {
  const { winner } = calculateWinner(board)
  if (winner === 'O') return 10
  if (winner === 'X') return -10
  if (board.every(Boolean)) return 0

  if (isMaximizing) {
    let best = -Infinity
    for (let i = 0; i < 9; i += 1) {
      if (!board[i]) {
        board[i] = 'O'
        best = Math.max(best, minimax(board, false))
        board[i] = null
      }
    }
    return best
  } else {
    let best = Infinity
    for (let i = 0; i < 9; i += 1) {
      if (!board[i]) {
        board[i] = 'X'
        best = Math.min(best, minimax(board, true))
        board[i] = null
      }
    }
    return best
  }
}

function getAiMove(board, difficulty) {
  const empty = board.map((v, i) => (v ? null : i)).filter((v) => v !== null)
  if (empty.length === 0) return -1

  if (difficulty === 'easy') {
    return empty[Math.floor(Math.random() * empty.length)]
  }

  if (difficulty === 'medium' && Math.random() < 0.4) {
    return empty[Math.floor(Math.random() * empty.length)]
  }

  let bestScore = -Infinity
  let move = empty[0]
  for (const idx of empty) {
    board[idx] = 'O'
    const score = minimax(board, false)
    board[idx] = null
    if (score > bestScore) {
      bestScore = score
      move = idx
    }
  }
  return move
}

export function TicTacToeGame({ difficulty = 'medium', onGameComplete, bestScore = 0, playSound }) {
  const [mode, setMode] = useState('ai') // ai | pvp
  const [board, setBoard] = useState(Array(9).fill(null))
  const [isXNext, setIsXNext] = useState(true)
  const [started, setStarted] = useState(false)
  const [score, setScore] = useState(0)
  const [tally, setTally] = useState({ xWins: 0, oWins: 0, draws: 0 })
  const [roundResult, setRoundResult] = useState(null)
  const [aiThinking, setAiThinking] = useState(false)

  const { winner, line } = calculateWinner(board)
  const isDraw = !winner && board.every(Boolean)

  const finishRound = useCallback(
    (resultWinner) => {
      const pointsGain =
        resultWinner === 'X'
          ? difficulty === 'hard'
            ? 150
            : difficulty === 'medium'
              ? 100
              : 70
          : resultWinner === null
            ? 25
            : 0

      const nextScore = score + pointsGain
      setScore(nextScore)
      setTally((prev) => ({
        xWins: prev.xWins + (resultWinner === 'X' ? 1 : 0),
        oWins: prev.oWins + (resultWinner === 'O' ? 1 : 0),
        draws: prev.draws + (resultWinner === null ? 1 : 0),
      }))
      setRoundResult(resultWinner === 'X' ? 'X' : resultWinner === 'O' ? 'O' : 'draw')

      if (resultWinner === 'X') playSound?.('tttWin')
      else if (resultWinner === 'O' && mode === 'ai') playSound?.('lose')
      else if (resultWinner === 'O') playSound?.('tttWin')
      else playSound?.('tttDraw')

      onGameComplete?.({
        score: nextScore,
        won: resultWinner === 'X',
        durationSec: 20,
        details:
          resultWinner === null
            ? `Draw (${mode === 'ai' ? difficulty : '2P'})`
            : `${resultWinner} won (${mode === 'ai' ? `vs ${difficulty} AI` : '2P Local'})`,
      })
    },
    [difficulty, mode, onGameComplete, playSound, score]
  )

  const handleCellClick = (index) => {
    if (!started || board[index] || winner || isDraw || aiThinking) return
    const next = [...board]
    const symbol = isXNext ? 'X' : 'O'
    next[index] = symbol
    setBoard(next)
    playSound?.(symbol === 'X' ? 'tttX' : 'tttO')

    const res = calculateWinner(next)
    if (res.winner) {
      finishRound(res.winner)
      return
    }
    if (next.every(Boolean)) {
      finishRound(null)
      return
    }
    setIsXNext(!isXNext)
  }

  useEffect(() => {
    if (!started || mode !== 'ai' || isXNext || winner || isDraw) return undefined
    setAiThinking(true)
    const timer = setTimeout(() => {
      const next = [...board]
      const move = getAiMove(next, difficulty)
      if (move >= 0) {
        next[move] = 'O'
        setBoard(next)
        playSound?.('tttO')
        const res = calculateWinner(next)
        if (res.winner) finishRound(res.winner)
        else if (next.every(Boolean)) finishRound(null)
        else setIsXNext(true)
      }
      setAiThinking(false)
    }, 360)
    return () => clearTimeout(timer)
  }, [board, difficulty, finishRound, isDraw, isXNext, mode, playSound, started, winner])

  const startNewRound = (resetSessionScore = false) => {
    setBoard(Array(9).fill(null))
    setIsXNext(true)
    setRoundResult(null)
    setAiThinking(false)
    setStarted(true)
    if (resetSessionScore) {
      setScore(0)
      setTally({ xWins: 0, oWins: 0, draws: 0 })
    }
    playSound?.('click')
  }

  return (
    <div className="flex flex-col items-center gap-5 max-w-md mx-auto">
      {/* Mode selector */}
      <div className="w-full grid grid-cols-2 gap-2 p-1 rounded-2xl bg-white/5 border border-white/10">
        <button
          onClick={() => {
            setMode('ai')
            startNewRound(false)
          }}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-heading font-semibold transition-all cursor-pointer ${
            mode === 'ai'
              ? 'bg-purple-500/25 text-white border border-purple-400/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Bot className="w-4 h-4 text-cyan-300" /> Vs AI ({difficulty})
        </button>
        <button
          onClick={() => {
            setMode('pvp')
            startNewRound(false)
          }}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-heading font-semibold transition-all cursor-pointer ${
            mode === 'pvp'
              ? 'bg-cyan-500/20 text-white border border-cyan-400/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4 text-purple-300" /> 2-Player Local
        </button>
      </div>

      {/* Scoreboard */}
      <div className="w-full grid grid-cols-4 gap-2 text-center">
        <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30">
          <p className="text-[10px] text-purple-300 uppercase">X Wins</p>
          <p className="text-lg font-display font-bold text-white">{tally.xWins}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
          <p className="text-[10px] text-slate-400 uppercase">Draws</p>
          <p className="text-lg font-display font-bold text-slate-200">{tally.draws}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
          <p className="text-[10px] text-cyan-300 uppercase">O Wins</p>
          <p className="text-lg font-display font-bold text-white">{tally.oWins}</p>
        </div>
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
          <p className="text-[10px] text-amber-300 uppercase flex items-center justify-center gap-0.5">
            <Trophy className="w-2.5 h-2.5" /> Best
          </p>
          <p className="text-lg font-display font-bold text-amber-200">
            {Math.max(bestScore, score)}
          </p>
        </div>
      </div>

      {/* Turn Indicator */}
      <div className="text-sm font-heading font-semibold text-slate-300 h-6 flex items-center">
        {!started && 'Press Start to initialize the holographic grid'}
        {started && roundResult === 'X' && (
          <span className="text-purple-300 font-display">Player X Wins! (+{difficulty === 'hard' ? 150 : difficulty === 'medium' ? 100 : 70} pts)</span>
        )}
        {started && roundResult === 'O' && (
          <span className="text-cyan-300 font-display">
            {mode === 'ai' ? 'PLAYNEX AI Wins!' : 'Player O Wins!'}
          </span>
        )}
        {started && roundResult === 'draw' && (
          <span className="text-amber-300 font-display">Stalemate Draw (+25 pts)</span>
        )}
        {started && !roundResult && (
          <span>
            {aiThinking ? (
              <span className="text-cyan-300 animate-pulse">AI calculating move...</span>
            ) : (
              <>
                Turn:{' '}
                <span className={isXNext ? 'text-purple-300 font-bold' : 'text-cyan-300 font-bold'}>
                  {isXNext ? 'X (You)' : mode === 'ai' ? 'O (AI)' : 'O (Player 2)'}
                </span>
              </>
            )}
          </span>
        )}
      </div>

      {/* Grid */}
      <div className="relative w-full max-w-[340px] aspect-square p-3 rounded-3xl glass-panel border border-purple-500/30 grid grid-cols-3 gap-3">
        {board.map((cell, idx) => {
          const isWinCell = line.includes(idx)
          return (
            <button
              key={idx}
              onClick={() => handleCellClick(idx)}
              disabled={!started || Boolean(cell) || Boolean(winner) || isDraw}
              className={`rounded-2xl border flex items-center justify-center text-4xl sm:text-5xl font-display font-black transition-all cursor-pointer disabled:cursor-default ${
                isWinCell
                  ? 'bg-gradient-to-br from-purple-600/40 to-cyan-500/35 border-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.45)]'
                  : 'bg-[#0b0e1e]/90 hover:bg-white/8 border-white/10 hover:border-purple-400/40'
              }`}
              aria-label={`Grid cell ${idx + 1}`}
            >
              {cell && (
                <motion.span
                  initial={{ scale: 0.3, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={
                    cell === 'X'
                      ? 'text-purple-300 drop-shadow-[0_0_12px_rgba(192,132,252,0.75)]'
                      : 'text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.75)]'
                  }
                >
                  {cell}
                </motion.span>
              )}
            </button>
          )
        })}

        {!started && (
          <div className="absolute inset-0 rounded-3xl bg-[#06070d]/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4 p-6 text-center">
            <h3 className="text-xl font-display font-extrabold neon-text-gradient">GRIDLOCK CORE</h3>
            <Button onClick={() => startNewRound(false)} icon={Play} size="lg">
              Start Match
            </Button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={() => startNewRound(false)} icon={roundResult ? Play : RotateCcw} size="sm">
          {roundResult ? 'Next Round' : 'Restart Grid'}
        </Button>
        <Button onClick={() => startNewRound(true)} variant="secondary" size="sm" icon={RotateCcw}>
          Reset Score ({score})
        </Button>
      </div>
    </div>
  )
}
