import { Play, RotateCcw, Trophy } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '../components/common/Button'

const W = 440
const H = 500
const DRONE_X = 110
const DRONE_R = 14
const PIPE_W = 58

const DIFF_CFG = {
  easy: { gravity: 0.36, jump: -7.1, gap: 158, speed: 2.3, spawnDist: 230, label: 'Easy' },
  medium: { gravity: 0.44, jump: -7.8, gap: 132, speed: 2.85, spawnDist: 215, label: 'Medium' },
  hard: { gravity: 0.52, jump: -8.3, gap: 112, speed: 3.45, spawnDist: 200, label: 'Hard' },
}

export function FlappyNeonGame({ difficulty = 'medium', onGameComplete, bestScore = 0, playSound }) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const [status, setStatus] = useState('idle') // idle | playing | gameover
  const [score, setScore] = useState(0)
  const [sessionBest, setSessionBest] = useState(bestScore)

  const cfg = DIFF_CFG[difficulty] || DIFF_CFG.medium

  const stateRef = useRef({
    droneY: H / 2,
    vel: 0,
    pipes: [],
    particles: [],
    stars: Array.from({ length: 34 }, () => ({
      x: Math.random() * W,
      y: Math.random() * (H - 80),
      s: Math.random() * 2 + 0.6,
    })),
    score: 0,
    startTime: 0,
    reported: false,
    scroll: 0,
  })

  useEffect(() => {
    setSessionBest((prev) => Math.max(prev, bestScore))
  }, [bestScore])

  const drawScene = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const st = stateRef.current

    // Sky gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#050611')
    bg.addColorStop(0.55, '#0f1030')
    bg.addColorStop(1, '#1a1140')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // Stars
    ctx.fillStyle = 'rgba(191, 219, 254, 0.7)'
    st.stars.forEach((star) => {
      ctx.beginPath()
      ctx.arc(star.x, star.y, star.s, 0, Math.PI * 2)
      ctx.fill()
    })

    // Distant skyline silhouettes
    ctx.fillStyle = 'rgba(12, 16, 36, 0.85)'
    const offset = -(st.scroll * 0.25) % 80
    for (let x = offset - 80; x < W + 80; x += 80) {
      const h1 = 80 + ((Math.abs(Math.floor(x / 80)) * 37) % 90)
      ctx.fillRect(x, H - 34 - h1, 36, h1)
      ctx.fillRect(x + 40, H - 34 - h1 * 0.68, 34, h1 * 0.68)
    }

    // Laser pipes
    st.pipes.forEach((p) => {
      const topH = p.gapY - cfg.gap / 2
      const botY = p.gapY + cfg.gap / 2
      const botH = H - 34 - botY

      const pipeGrad = ctx.createLinearGradient(p.x, 0, p.x + PIPE_W, 0)
      pipeGrad.addColorStop(0, '#4c1d95')
      pipeGrad.addColorStop(0.5, '#7c3aed')
      pipeGrad.addColorStop(1, '#0891b2')

      ctx.save()
      ctx.fillStyle = pipeGrad
      ctx.shadowColor = '#a855f7'
      ctx.shadowBlur = 14
      ctx.fillRect(p.x, 0, PIPE_W, topH)
      ctx.fillRect(p.x, botY, PIPE_W, botH)

      // Glowing caps
      ctx.fillStyle = '#22d3ee'
      ctx.shadowColor = '#22d3ee'
      ctx.fillRect(p.x - 4, topH - 12, PIPE_W + 8, 12)
      ctx.fillRect(p.x - 4, botY, PIPE_W + 8, 12)
      ctx.restore()
    })

    // Ground strip
    ctx.fillStyle = '#070914'
    ctx.fillRect(0, H - 34, W, 34)
    ctx.fillStyle = '#22d3ee'
    ctx.fillRect(0, H - 34, W, 2)

    // Thruster particles
    st.particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life)
      ctx.fillStyle = pt.color
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.globalAlpha = 1

    // Cyber Drone
    ctx.save()
    ctx.translate(DRONE_X, st.droneY)
    const tilt = Math.max(-0.45, Math.min(0.65, st.vel * 0.065))
    ctx.rotate(tilt)
    ctx.shadowColor = '#22d3ee'
    ctx.shadowBlur = 18
    ctx.fillStyle = '#22d3ee'
    ctx.beginPath()
    ctx.moveTo(DRONE_R + 6, 0)
    ctx.lineTo(-DRONE_R, -DRONE_R + 2)
    ctx.lineTo(-DRONE_R + 5, 0)
    ctx.lineTo(-DRONE_R, DRONE_R - 2)
    ctx.closePath()
    ctx.fill()

    // Core cockpit
    ctx.fillStyle = '#f0abfc'
    ctx.beginPath()
    ctx.arc(2, 0, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    // Score watermark
    ctx.fillStyle = 'rgba(255,255,255,0.92)'
    ctx.font = '800 34px Orbitron, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(String(st.score), W / 2, 54)
  }, [cfg.gap])

  const endGame = useCallback(() => {
    const st = stateRef.current
    if (st.reported) return
    st.reported = true
    setStatus('gameover')
    playSound?.('flappyCrash')
    setSessionBest((prev) => Math.max(prev, st.score))
    onGameComplete?.({
      score: st.score,
      won: st.score >= 5,
      durationSec: (Date.now() - st.startTime) / 1000,
      details: `${st.score} gates cleared (${cfg.label})`,
    })
  }, [cfg.label, onGameComplete, playSound])

  const pulse = useCallback(() => {
    if (status !== 'playing') return
    const st = stateRef.current
    st.vel = cfg.jump
    playSound?.('flappyFlap')
    for (let i = 0; i < 6; i += 1) {
      st.particles.push({
        x: DRONE_X - 10,
        y: st.droneY + (Math.random() - 0.5) * 8,
        vx: -2.2 - Math.random() * 1.5,
        vy: 1 + Math.random() * 1.8,
        r: 2.5 + Math.random() * 2,
        life: 0.95,
        color: i % 2 === 0 ? '#22d3ee' : '#e879f9',
      })
    }
  }, [cfg.jump, playSound, status])

  const startGame = useCallback(() => {
    stateRef.current = {
      droneY: H * 0.44,
      vel: -4,
      pipes: [
        {
          x: W + 60,
          gapY: 140 + Math.random() * (H - 300),
          passed: false,
        },
      ],
      particles: [],
      stars: stateRef.current.stars,
      score: 0,
      startTime: Date.now(),
      reported: false,
      scroll: 0,
    }
    setScore(0)
    setStatus('playing')
    playSound?.('click')
  }, [playSound])

  useEffect(() => {
    drawScene()
    if (status !== 'playing') return undefined

    const loop = () => {
      const st = stateRef.current
      st.scroll += cfg.speed
      st.vel += cfg.gravity
      st.droneY += st.vel

      // Spawn new pipes
      const last = st.pipes[st.pipes.length - 1]
      if (!last || W - last.x >= cfg.spawnDist) {
        const margin = cfg.gap / 2 + 52
        st.pipes.push({
          x: W + 24,
          gapY: margin + Math.random() * (H - 34 - margin * 2),
          passed: false,
        })
      }

      // Move pipes & check collisions
      st.pipes.forEach((p) => {
        p.x -= cfg.speed
        if (!p.passed && p.x + PIPE_W < DRONE_X - DRONE_R) {
          p.passed = true
          st.score += 1
          setScore(st.score)
          playSound?.('flappyGate')
        }

        const withinX = DRONE_X + DRONE_R - 3 > p.x && DRONE_X - DRONE_R + 3 < p.x + PIPE_W
        const topEdge = p.gapY - cfg.gap / 2
        const botEdge = p.gapY + cfg.gap / 2
        if (withinX && (st.droneY - DRONE_R + 3 < topEdge || st.droneY + DRONE_R - 3 > botEdge)) {
          endGame()
        }
      })

      st.pipes = st.pipes.filter((p) => p.x + PIPE_W > -20)

      // Ambient trail
      if (Math.random() < 0.5) {
        st.particles.push({
          x: DRONE_X - 12,
          y: st.droneY,
          vx: -1.8,
          vy: (Math.random() - 0.5) * 0.8,
          r: 2.2,
          life: 0.7,
          color: '#38bdf8',
        })
      }
      st.particles = st.particles.filter((pt) => pt.life > 0.05)
      st.particles.forEach((pt) => {
        pt.x += pt.vx
        pt.y += pt.vy
        pt.life -= 0.05
      })

      // Stars drift
      st.stars.forEach((s) => {
        s.x -= 0.35
        if (s.x < 0) s.x = W
      })

      // Floor / Ceiling
      if (st.droneY + DRONE_R >= H - 34 || st.droneY - DRONE_R <= 0) {
        endGame()
      }

      drawScene()
      if (!st.reported) {
        rafRef.current = requestAnimationFrame(loop)
      }
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [cfg.gap, cfg.gravity, cfg.spawnDist, cfg.speed, drawScene, endGame, playSound, status])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        if (status === 'playing') {
          e.preventDefault()
          pulse()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pulse, status])

  return (
    <div className="flex flex-col items-center gap-5">
      {/* HUD */}
      <div className="w-full max-w-[440px] flex items-center justify-between">
        <div className="px-4 py-2 rounded-xl bg-white/5 border border-cyan-500/30">
          <p className="text-[10px] uppercase text-slate-400">Gates</p>
          <p className="text-xl font-display font-bold text-cyan-300 leading-none mt-0.5">{score}</p>
        </div>
        <div className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-right">
          <p className="text-[10px] uppercase text-amber-300 flex items-center justify-end gap-1">
            <Trophy className="w-3 h-3" /> Best
          </p>
          <p className="text-xl font-display font-bold text-amber-200 leading-none mt-0.5">
            {Math.max(sessionBest, score)}
          </p>
        </div>
      </div>

      {/* Canvas */}
      <div
        onClick={status === 'playing' ? pulse : undefined}
        className="relative rounded-2xl overflow-hidden border border-purple-500/40 shadow-[0_0_40px_rgba(34,211,238,0.18)] cursor-pointer select-none max-w-full"
      >
        <canvas ref={canvasRef} width={W} height={H} className="block w-full max-w-[440px] h-auto" />

        {status === 'idle' && (
          <div className="absolute inset-0 bg-[#06070d]/72 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <h3 className="text-3xl font-display font-extrabold neon-text-gradient">NEON GLIDE</h3>
            <p className="text-xs text-slate-300 mt-2 max-w-xs">
              Click, tap, or press Space to pulse thrusters. Fly between the laser gates!
            </p>
            <Button onClick={startGame} icon={Play} size="lg" className="mt-5">
              Launch Drone
            </Button>
          </div>
        )}

        {status === 'gameover' && (
          <div className="absolute inset-0 bg-[#06070d]/82 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-rose-400 font-semibold">Hull Breached</p>
            <h3 className="text-3xl font-display font-extrabold text-white mt-1">CRASHED</h3>
            <p className="text-sm text-slate-300 mt-2">
              Gates Cleared: <span className="text-cyan-300 font-bold">{score}</span> · Best:{' '}
              <span className="text-amber-300 font-bold">{Math.max(sessionBest, score)}</span>
            </p>
            <Button onClick={startGame} icon={RotateCcw} size="lg" className="mt-5">
              Fly Again
            </Button>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400">
        Controls: <span className="text-cyan-300 font-semibold">Space / Up Arrow / Tap</span> to boost
      </p>
    </div>
  )
}
