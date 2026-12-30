let audioCtx = null

function getContext() {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (AudioContext) {
      audioCtx = new AudioContext()
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function playTone(
  freq,
  duration = 0.08,
  type = 'sine',
  volume = 0.06,
  slideTo = null,
  delay = 0
) {
  const ctx = getContext()
  if (!ctx) return
  try {
    const start = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(Math.max(40, freq), start)
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), start + duration)
    }
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.linearRampToValueAtTime(volume, start + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0008, start + duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(start)
    osc.stop(start + duration + 0.02)
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}

function playNoise(duration = 0.12, volume = 0.04, filterFreq = 900, delay = 0) {
  const ctx = getContext()
  if (!ctx) return
  try {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration))
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = Math.random() * 2 - 1
    }
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime + delay)
    const gain = ctx.createGain()
    const start = ctx.currentTime + delay
    gain.gain.setValueAtTime(volume, start)
    gain.gain.exponentialRampToValueAtTime(0.0008, start + duration)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    source.start(start)
    source.stop(start + duration + 0.02)
  } catch {
    // Ignore audio errors
  }
}

export const soundFX = {
  // General UI
  click: () => playTone(520, 0.045, 'triangle', 0.04, 680),
  score: () => playTone(580, 0.09, 'sine', 0.06, 880),
  flip: () => playTone(360, 0.06, 'triangle', 0.045, 520),
  jump: () => playTone(260, 0.1, 'sine', 0.055, 560),
  win: () => {
    playTone(523.25, 0.12, 'triangle', 0.07, null, 0)
    playTone(659.25, 0.12, 'triangle', 0.07, null, 0.09)
    playTone(783.99, 0.22, 'triangle', 0.08, null, 0.18)
  },
  achievement: () => {
    playTone(659.25, 0.11, 'sine', 0.07, null, 0)
    playTone(880, 0.12, 'sine', 0.07, null, 0.085)
    playTone(1046.5, 0.25, 'sine', 0.08, null, 0.17)
  },
  lose: () => {
    playTone(280, 0.16, 'sawtooth', 0.05, 190, 0)
    playTone(190, 0.26, 'sawtooth', 0.045, 110, 0.13)
  },
  error: () => playTone(180, 0.12, 'square', 0.035, 140),

  // 1. Snake Game
  snakeMove: () => playTone(210, 0.032, 'triangle', 0.022, 260),
  snakeEat: () => {
    playTone(540, 0.07, 'sine', 0.06, 820, 0)
    playTone(860, 0.09, 'triangle', 0.045, 1080, 0.055)
  },
  snakeBonus: () => {
    playTone(660, 0.07, 'triangle', 0.065, null, 0)
    playTone(880, 0.08, 'triangle', 0.065, null, 0.06)
    playTone(1174, 0.16, 'sine', 0.07, 1320, 0.12)
  },
  snakePause: () => {
    playTone(440, 0.08, 'triangle', 0.045, 330, 0)
    playTone(330, 0.09, 'triangle', 0.04, null, 0.07)
  },
  snakeDie: () => {
    playNoise(0.16, 0.05, 600, 0)
    playTone(300, 0.18, 'sawtooth', 0.055, 140, 0)
    playTone(150, 0.28, 'sawtooth', 0.05, 65, 0.16)
  },

  // 2. Tic Tac Toe
  tttX: () => {
    playTone(620, 0.06, 'sawtooth', 0.032, 860, 0)
    playTone(420, 0.05, 'triangle', 0.035, 580, 0.03)
  },
  tttO: () => {
    playTone(460, 0.1, 'sine', 0.055, 590, 0)
  },
  tttWin: () => {
    playTone(523.25, 0.11, 'triangle', 0.065, null, 0)
    playTone(659.25, 0.11, 'triangle', 0.065, null, 0.08)
    playTone(783.99, 0.12, 'triangle', 0.07, null, 0.16)
    playTone(1046.5, 0.26, 'sine', 0.07, null, 0.24)
  },
  tttDraw: () => {
    playTone(320, 0.12, 'triangle', 0.045, 290, 0)
    playTone(290, 0.16, 'triangle', 0.04, 260, 0.12)
  },

  // 3. Rock Paper Scissors
  rpsSelect: () => {
    playNoise(0.05, 0.028, 1600, 0)
    playTone(340, 0.06, 'triangle', 0.045, 560, 0)
  },
  rpsWin: () => {
    playNoise(0.07, 0.03, 1800, 0)
    playTone(480, 0.09, 'triangle', 0.06, 720, 0.02)
    playTone(760, 0.14, 'sine', 0.065, 980, 0.1)
  },
  rpsLose: () => {
    playNoise(0.08, 0.03, 480, 0)
    playTone(260, 0.14, 'sawtooth', 0.045, 130, 0.02)
  },
  rpsDraw: () => {
    playTone(410, 0.07, 'square', 0.028, 410, 0)
    playTone(410, 0.09, 'square', 0.028, 390, 0.09)
  },

  // 4. Memory Card Matching
  memFlip: () => {
    playNoise(0.045, 0.022, 2200, 0)
    playTone(380, 0.055, 'sine', 0.042, 620, 0)
  },
  memMatch: () => {
    playTone(698.46, 0.11, 'sine', 0.06, null, 0)
    playTone(1046.5, 0.18, 'sine', 0.065, 1174, 0.085)
  },
  memMismatch: () => {
    playTone(240, 0.09, 'triangle', 0.045, 195, 0)
    playTone(190, 0.12, 'triangle', 0.04, 150, 0.08)
  },
  memClear: () => {
    playTone(523.25, 0.1, 'sine', 0.06, null, 0)
    playTone(659.25, 0.1, 'sine', 0.06, null, 0.075)
    playTone(783.99, 0.1, 'sine', 0.065, null, 0.15)
    playTone(1046.5, 0.3, 'triangle', 0.075, null, 0.225)
  },

  // 5. 2048 Puzzle
  g2048Slide: () => {
    playNoise(0.045, 0.018, 1200, 0)
    playTone(250, 0.045, 'triangle', 0.028, 340, 0)
  },
  g2048Merge: () => {
    playTone(460, 0.08, 'sine', 0.055, 700, 0)
    playTone(690, 0.1, 'triangle', 0.04, null, 0.045)
  },
  g2048HighMerge: () => {
    playTone(523.25, 0.11, 'triangle', 0.06, null, 0)
    playTone(783.99, 0.12, 'sine', 0.065, null, 0.05)
    playTone(1046.5, 0.2, 'sine', 0.06, 1244, 0.1)
  },
  g2048Undo: () => playTone(560, 0.09, 'triangle', 0.04, 300, 0),
  g2048Win: () => {
    playTone(587.33, 0.1, 'triangle', 0.065, null, 0)
    playTone(739.99, 0.1, 'triangle', 0.065, null, 0.08)
    playTone(880, 0.12, 'triangle', 0.07, null, 0.16)
    playTone(1174.66, 0.32, 'sine', 0.08, null, 0.24)
  },
  g2048Over: () => {
    playTone(300, 0.15, 'sawtooth', 0.04, 210, 0)
    playTone(210, 0.25, 'sawtooth', 0.04, 120, 0.14)
  },

  // 6. Neon Glide (Flappy Bird)
  flappyFlap: () => {
    playNoise(0.055, 0.024, 1500, 0)
    playTone(220, 0.1, 'sine', 0.05, 520, 0)
  },
  flappyGate: () => {
    playTone(880, 0.07, 'sine', 0.055, 1180, 0)
    playTone(1320, 0.09, 'triangle', 0.04, null, 0.055)
  },
  flappyCrash: () => {
    playNoise(0.22, 0.065, 420, 0)
    playTone(220, 0.2, 'sawtooth', 0.06, 75, 0)
  },

  // 7. Number Guessing Game (Vault)
  numHot: () => {
    playTone(780, 0.07, 'sine', 0.055, 980, 0)
    playTone(980, 0.1, 'sine', 0.06, 1180, 0.08)
  },
  numWarm: () => playTone(520, 0.1, 'triangle', 0.05, 620, 0),
  numCold: () => playTone(260, 0.15, 'sine', 0.045, 190, 0),
  numError: () => {
    playTone(190, 0.08, 'square', 0.032, 160, 0)
    playTone(150, 0.1, 'square', 0.028, 120, 0.08)
  },
  numCrack: () => {
    playTone(440, 0.07, 'triangle', 0.055, null, 0)
    playTone(554.37, 0.07, 'triangle', 0.055, null, 0.07)
    playTone(659.25, 0.08, 'triangle', 0.06, null, 0.14)
    playTone(880, 0.26, 'sine', 0.075, null, 0.21)
  },
  numFail: () => {
    playTone(210, 0.18, 'sawtooth', 0.05, 150, 0)
    playTone(145, 0.28, 'sawtooth', 0.05, 90, 0.16)
  },

  // 8. Word Puzzle Game
  wordTap: () => {
    playNoise(0.022, 0.02, 2800, 0)
    playTone(640, 0.035, 'triangle', 0.036, 760, 0)
  },
  wordUndo: () => playTone(320, 0.045, 'triangle', 0.032, 220, 0),
  wordShuffle: () => {
    playTone(420, 0.04, 'triangle', 0.028, null, 0)
    playTone(560, 0.04, 'triangle', 0.028, null, 0.04)
    playTone(720, 0.05, 'triangle', 0.03, null, 0.08)
  },
  wordHint: () => {
    playTone(660, 0.09, 'sine', 0.05, 990, 0)
    playTone(990, 0.15, 'sine', 0.045, 1320, 0.07)
  },
  wordCorrect: () => {
    playTone(523.25, 0.09, 'triangle', 0.06, null, 0)
    playTone(659.25, 0.09, 'triangle', 0.06, null, 0.075)
    playTone(783.99, 0.18, 'sine', 0.065, null, 0.15)
  },
  wordWrong: () => {
    playTone(220, 0.1, 'sawtooth', 0.038, 175, 0)
    playTone(170, 0.14, 'sawtooth', 0.035, 135, 0.085)
  },
  wordComplete: () => {
    playTone(523.25, 0.1, 'triangle', 0.065, null, 0)
    playTone(659.25, 0.1, 'triangle', 0.065, null, 0.08)
    playTone(783.99, 0.1, 'triangle', 0.07, null, 0.16)
    playTone(1046.5, 0.3, 'sine', 0.075, null, 0.24)
  },
}
