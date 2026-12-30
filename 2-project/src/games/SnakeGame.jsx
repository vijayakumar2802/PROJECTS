import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw, Trophy } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '../components/common/Button'

const GRID_SIZE = 20
const CELL = 22
const BOARD_PX = GRID_SIZE * CELL

const DIFF_CONFIG = {
  easy: { speed: 155, wrap: true, label: 'Easy (Wrap Walls)' },
  medium: { speed: 112, wrap: false, label: 'Medium (Classic)' },
  hard: { speed: 78, wrap: false, label: 'Hard (Turbo)' },
}

function randomEmptyCell(snake, exclude = []) {
  const occupied = new Set([...snake, ...exclude].map((c) => `${c.x},${c.y}`))
  let attempts = 0
  while (attempts < 400) {
    const x = Math.floor(Math.random() * GRID_SIZE)
    const y = Math.floor(Math.random() * GRID_SIZE)
    if (!occupied.has(`${x},${y}`)) return { x, y }
    attempts += 1
  }
  return { x: 1, y: 1 }
}

export function SnakeGame({ difficulty = 'medium', onGameComplete, bestScore = 0, playSound }) {
  const canvasRef = useRef(null)
  const [status, setStatus] = useState('idle') // idle | playing | paused | gameover
  const [score, setScore] = useState(0)
  const [length, setLength] = useState(3)
  const [sessionBest, setSessionBest] = useState(bestScore)

  const stateRef = useRef({
    snake: [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ],
    dir: { x: 1, y: 0 },
    nextDir: { x: 1, y: 0 },
    food: { x: 15, y: 10 },
    bonus: null,
    bonusTimer: 0,
    particles: [],
    score: 0,
    startTime: 0,
    reported: false,
  })

  useEffect(() => {
    setSessionBest((prev) => Math.max(prev, bestScore))
  }, [bestScore])

  const cfg = DIFF_CONFIG[difficulty] || DIFF_CONFIG.medium

  const spawnParticles = useCallback((gx, gy, color) => {
    const cx = gx * CELL + CELL / 2
    const cy = gy * CELL + CELL / 2
    for (let i = 0; i < 12; i += 1) {
      const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.4
      const speed = 1.4 + Math.random() * 2.8
      stateRef.current.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color,
      })
    }
  }, [])

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const st = stateRef.current

    // Background
    ctx.fillStyle = '#070914'
    ctx.fillRect(0, 0, BOARD_PX, BOARD_PX)

    // Subtle grid
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.08)'
    ctx.lineWidth = 1
    for (let i = 0; i <= GRID_SIZE; i += 1) {
      const p = i * CELL
      ctx.beginPath()
      ctx.moveTo(p, 0)
      ctx.lineTo(p, BOARD_PX)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, p)
      ctx.lineTo(BOARD_PX, p)
      ctx.stroke()
    }

    // Wrap border indicator
    if (cfg.wrap) {
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)'
      ctx.lineWidth = 2
      ctx.setLineDash([6, 6])
      ctx.strokeRect(1, 1, BOARD_PX - 2, BOARD_PX - 2)
      ctx.setLineDash([])
    } else {
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)'
      ctx.lineWidth = 2
      ctx.strokeRect(1, 1, BOARD_PX - 2, BOARD_PX - 2)
    }

    // Food orb (cyan)
    const fx = st.food.x * CELL + CELL / 2
    const fy = st.food.y * CELL + CELL / 2
    ctx.save()
    ctx.shadowColor = '#22d3ee'
    ctx.shadowBlur = 16
    ctx.fillStyle = '#22d3ee'
    ctx.beginPath()
    ctx.arc(fx, fy, CELL * 0.34, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ecfeff'
    ctx.beginPath()
    ctx.arc(fx - 2, fy - 2, CELL * 0.12, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    // Bonus orb (purple)
    if (st.bonus) {
      const bx = st.bonus.x * CELL + CELL / 2
      const by = st.bonus.y * CELL + CELL / 2
      ctx.save()
      ctx.shadowColor = '#e879f9'
      ctx.shadowBlur = 20
      ctx.fillStyle = '#d946ef'
      ctx.beginPath()
      ctx.arc(bx, by, CELL * 0.4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fdf4ff'
      ctx.beginPath()
      ctx.arc(bx, by, CELL * 0.16, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // Snake body
    st.snake.forEach((seg, idx) => {
      const ratio = 1 - idx / Math.max(st.snake.length, 1)
      const x = seg.x * CELL + 2
      const y = seg.y * CELL + 2
      const size = CELL - 4
      ctx.save()
      if (idx === 0) {
        ctx.shadowColor = '#22d3ee'
        ctx.shadowBlur = 16
        ctx.fillStyle = '#67e8f9'
      } else {
        const g = Math.round(90 + ratio * 120)
        const b = Math.round(210 + ratio * 40)
        ctx.fillStyle = `rgb(${Math.round(168 - ratio * 110)}, ${g}, ${b})`
      }
      ctx.beginPath()
      ctx.roundRect(x, y, size, size, idx === 0 ? 7 : 5)
      ctx.fill()

      // Eyes on head
      if (idx === 0) {
        ctx.fillStyle = '#05070e'
        const ex = st.dir.x !== 0 ? (st.dir.x > 0 ? x + size - 5 : x + 3) : x + 4
        const ey = st.dir.y !== 0 ? (st.dir.y > 0 ? y + size - 5 : y + 3) : y + 4
        ctx.beginPath()
        ctx.arc(ex, ey, 1.8, 0, Math.PI * 2)
        if (st.dir.x !== 0) {
          ctx.arc(ex, ey + 9, 1.8, 0, Math.PI * 2)
        } else {
          ctx.arc(ex + 9, ey, 1.8, 0, Math.PI * 2)
        }
        ctx.fill()
      }
      ctx.restore()
    })

    // Particles
    st.particles = st.particles.filter((p) => p.life > 0.04)
    st.particles.forEach((p) => {
      p.x += p.vx
      p.y += p.vy
      p.life -= 0.06
      ctx.globalAlpha = Math.max(0, p.life)
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.globalAlpha = 1
  }, [cfg.wrap])

  const endGame = useCallback(() => {
    const st = stateRef.current
    if (st.reported) return
    st.reported = true
    setStatus('gameover')
    playSound?.('snakeDie')
    const durationSec = (Date.now() - st.startTime) / 1000
    setSessionBest((prev) => Math.max(prev, st.score))
    onGameComplete?.({
      score: st.score,
      won: st.score >= 50,
      durationSec,
      details: `Length ${st.snake.length} · ${cfg.label}`,
    })
  }, [cfg.label, onGameComplete, playSound])

  const startGame = useCallback(() => {
    const initialSnake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ]
    stateRef.current = {
      snake: initialSnake,
      dir: { x: 1, y: 0 },
      nextDir: { x: 1, y: 0 },
      food: randomEmptyCell(initialSnake),
      bonus: null,
      bonusTimer: 0,
      particles: [],
      score: 0,
      startTime: Date.now(),
      reported: false,
    }
    setScore(0)
    setLength(3)
    setStatus('playing')
    playSound?.('click')
    drawFrame()
  }, [drawFrame, playSound])

  const changeDirection = useCallback((nx, ny) => {
    const cur = stateRef.current.dir
    if (cur.x === -nx && cur.y === -ny) return
    const next = stateRef.current.nextDir
    if (next.x === nx && next.y === ny) return
    stateRef.current.nextDir = { x: nx, y: ny }
    playSound?.('snakeMove')
  }, [playSound])

  // Keyboard listeners
  useEffect(() => {
    const handleKey = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        if (status === 'playing' || status === 'paused') e.preventDefault()
      }
      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') changeDirection(0, -1)
      if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') changeDirection(0, 1)
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') changeDirection(-1, 0)
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') changeDirection(1, 0)
      if ((e.key === ' ' || e.key.toLowerCase() === 'p') && (status === 'playing' || status === 'paused')) {
        playSound?.('snakePause')
        setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [changeDirection, playSound, status])

  // Main game tick
  useEffect(() => {
    drawFrame()
    if (status !== 'playing') return undefined

    const timer = setInterval(() => {
      const st = stateRef.current
      st.dir = st.nextDir
      let head = { x: st.snake[0].x + st.dir.x, y: st.snake[0].y + st.dir.y }

      if (cfg.wrap) {
        head.x = (head.x + GRID_SIZE) % GRID_SIZE
        head.y = (head.y + GRID_SIZE) % GRID_SIZE
      } else if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        endGame()
        return
      }

      if (st.snake.some((seg) => seg.x === head.x && seg.y === head.y)) {
        endGame()
        return
      }

      st.snake.unshift(head)

      if (head.x === st.food.x && head.y === st.food.y) {
        st.score += 10
        setScore(st.score)
        setLength(st.snake.length)
        spawnParticles(head.x, head.y, '#22d3ee')
        playSound?.('snakeEat')
        st.food = randomEmptyCell(st.snake, st.bonus ? [st.bonus] : [])
        if (!st.bonus && Math.random() < 0.28) {
          st.bonus = randomEmptyCell(st.snake, [st.food])
          st.bonusTimer = 38
        }
      } else if (st.bonus && head.x === st.bonus.x && head.y === st.bonus.y) {
        st.score += 30
        setScore(st.score)
        setLength(st.snake.length)
        spawnParticles(head.x, head.y, '#e879f9')
        playSound?.('snakeBonus')
        st.bonus = null
        st.bonusTimer = 0
      } else {
        st.snake.pop()
      }

      if (st.bonus) {
        st.bonusTimer -= 1
        if (st.bonusTimer <= 0) st.bonus = null
      }

      drawFrame()
    }, cfg.speed)

    return () => clearInterval(timer)
  }, [cfg.speed, cfg.wrap, drawFrame, endGame, playSound, spawnParticles, status])

  return (
    <div className="flex flex-col items-center gap-5">
      {/* HUD */}
      <div className="w-full max-w-[440px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-white/5 border border-cyan-500/30">
            <p className="text-[10px] uppercase tracking-widest text-slate-400">Score</p>
            <p className="text-xl font-display font-bold text-cyan-300 leading-none mt-0.5">{score}</p>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/5 border border-purple-500/30">
            <p className="text-[10px] uppercase tracking-widest text-slate-400">Length</p>
            <p className="text-xl font-display font-bold text-purple-300 leading-none mt-0.5">{length}</p>
          </div>
        </div>
        <div className="px-3.5 py-2 rounded-xl bg-white/5 border border-amber-500/30 text-right">
          <p className="text-[10px] uppercase tracking-widest text-slate-400 flex items-center justify-end gap-1">
            <Trophy className="w-3 h-3 text-amber-400" /> Best
          </p>
          <p className="text-xl font-display font-bold text-amber-300 leading-none mt-0.5">
            {Math.max(sessionBest, score)}
          </p>
        </div>
      </div>

      {/* Canvas Container */}
      <div className="relative rounded-2xl overflow-hidden border border-purple-500/35 shadow-[0_0_40px_rgba(168,85,247,0.18)] max-w-full">
        <canvas
          ref={canvasRef}
          width={BOARD_PX}
          height={BOARD_PX}
          className="block w-full max-w-[440px] aspect-square bg-[#070914]"
        />

        {status === 'idle' && (
          <div className="absolute inset-0 bg-[#06070d]/78 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <h3 className="text-2xl font-display font-extrabold neon-text-gradient">CYBER SERPENT</h3>
            <p className="text-xs text-slate-300 mt-2 max-w-xs">
              {cfg.label}. Collect cyan orbs (+10) & violet energy orbs (+30). Arrow keys / WASD to steer.
            </p>
            <Button onClick={startGame} icon={Play} size="lg" className="mt-5">
              Start Game
            </Button>
          </div>
        )}

        {status === 'paused' && (
          <div className="absolute inset-0 bg-[#06070d]/78 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
            <p className="text-2xl font-display font-bold text-cyan-300 tracking-widest">PAUSED</p>
            <Button onClick={() => setStatus('playing')} icon={Play}>
              Resume
            </Button>
          </div>
        )}

        {status === 'gameover' && (
          <div className="absolute inset-0 bg-[#06070d]/84 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <p className="text-xs uppercase tracking-[0.22em] text-rose-400 font-semibold">Run Terminated</p>
            <h3 className="text-3xl font-display font-extrabold text-white mt-1">GAME OVER</h3>
            <p className="text-sm text-slate-300 mt-2">
              Final Score: <span className="text-cyan-300 font-bold">{score}</span> · Best:{' '}
              <span className="text-amber-300 font-bold">{Math.max(sessionBest, score)}</span>
            </p>
            <Button onClick={startGame} icon={RotateCcw} size="lg" className="mt-5">
              Play Again
            </Button>
          </div>
        )}
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-2.5">
        {status === 'playing' || status === 'paused' ? (
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={status === 'paused' ? Play : Pause}
              onClick={() => {
                playSound?.('snakePause')
                setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))
              }}
            >
              {status === 'paused' ? 'Resume' : 'Pause'}
            </Button>
            <Button variant="secondary" size="sm" icon={RotateCcw} onClick={startGame}>
              Restart
            </Button>
          </>
        ) : (
          <Button variant="secondary" size="sm" icon={Play} onClick={startGame}>
            {status === 'gameover' ? 'Restart Game' : 'Start Game'}
          </Button>
        )}
      </div>

      {/* Touch / On-screen D-Pad */}
      <div className="grid grid-cols-3 gap-2 sm:hidden">
        <div />
        <button
          onClick={() => changeDirection(0, -1)}
          className="w-12 h-12 rounded-xl bg-white/8 border border-white/15 flex items-center justify-center text-cyan-300 active:bg-cyan-500/25"
          aria-label="Move Up"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />
        <button
          onClick={() => changeDirection(-1, 0)}
          className="w-12 h-12 rounded-xl bg-white/8 border border-white/15 flex items-center justify-center text-cyan-300 active:bg-cyan-500/25"
          aria-label="Move Left"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => changeDirection(0, 1)}
          className="w-12 h-12 rounded-xl bg-white/8 border border-white/15 flex items-center justify-center text-cyan-300 active:bg-cyan-500/25"
          aria-label="Move Down"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <button
          onClick={() => changeDirection(1, 0)}
          className="w-12 h-12 rounded-xl bg-white/8 border border-white/15 flex items-center justify-center text-cyan-300 active:bg-cyan-500/25"
          aria-label="Move Right"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}
