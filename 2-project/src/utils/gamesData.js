import heroBanner from '../assets/hero-banner.jpg'
import snakeImg from '../assets/game-snake.jpg'
import tictactoeImg from '../assets/game-tictactoe.svg'
import rpsImg from '../assets/game-rps.jpg'
import memoryImg from '../assets/game-memory.jpg'
import game2048Img from '../assets/game-2048.svg'
import flappyImg from '../assets/game-flappy.jpg'
import numberImg from '../assets/game-number.jpg'
import wordImg from '../assets/game-word.svg'

export { heroBanner }

export const GAME_CATEGORIES = [
  { id: 'all', name: 'All Games', description: 'Explore every playable game inside PLAYNEX' },
  { id: 'Arcade', name: 'Arcade', description: 'Fast reflexes, endless scores, pure neon energy' },
  { id: 'Strategy', name: 'Strategy', description: 'Outsmart adaptive AI cores and tactical rivals' },
  { id: 'Puzzle', name: 'Puzzle', description: 'Test logic, spatial fusion, and pattern mastery' },
  { id: 'Brain', name: 'Brain & Word', description: 'Sharpen memory, deduction, and vocabulary speed' },
]

export const GAMES = [
  {
    id: 'snake',
    slug: 'snake',
    title: 'Snake Game',
    subtitle: 'Cyber Serpent Arena',
    category: 'Arcade',
    thumbnail: snakeImg,
    difficultySupport: ['easy', 'medium', 'hard'],
    rating: 4.9,
    playersCount: '18.4K',
    avgDuration: '3–6 min',
    accent: 'from-cyan-500 to-purple-600',
    badge: 'Popular',
    tags: ['Canvas', 'Reflex', 'High Score'],
    description:
      'Pilot a neon cyber-serpent across an obsidian grid. Consume energy orbs to grow faster while avoiding walls and your own glowing trail.',
    instructions: [
      'Use Arrow Keys or WASD (or on-screen D-pad on mobile) to steer the serpent.',
      'Collect glowing cyan plasma orbs (+10 pts) and rare violet bonus orbs (+30 pts).',
      'Choose Easy (slower + wrap walls), Medium (classic), or Hard (turbo speed).',
      'Press Space or P to pause anytime. Beat your personal best score!',
    ],
  },
  {
    id: 'tic-tac-toe',
    slug: 'tic-tac-toe',
    title: 'Tic Tac Toe',
    subtitle: 'Gridlock Tactical Core',
    category: 'Strategy',
    thumbnail: tictactoeImg,
    difficultySupport: ['easy', 'medium', 'hard'],
    rating: 4.7,
    playersCount: '14.2K',
    avgDuration: '1–2 min',
    accent: 'from-purple-500 to-cyan-500',
    badge: 'Classic',
    tags: ['AI Mode', '2-Player', 'Minimax'],
    description:
      'Challenge the PLAYNEX tactical AI across Easy, Medium, or unbeatable Hard (Minimax) modes—or battle a friend locally on the holographic grid.',
    instructions: [
      'Select Vs AI or 2-Player Local mode before starting.',
      'Pick Easy (relaxed), Medium (smart), or Hard (unbeatable Minimax AI).',
      'Align 3 glowing X or O symbols horizontally, vertically, or diagonally.',
      'Earn score points and XP for every victory—higher difficulties award more!',
    ],
  },
  {
    id: 'rock-paper-scissors',
    slug: 'rock-paper-scissors',
    title: 'Rock Paper Scissors',
    subtitle: 'Cyber Relic Clash',
    category: 'Strategy',
    thumbnail: rpsImg,
    difficultySupport: ['easy', 'medium', 'hard'],
    rating: 4.6,
    playersCount: '11.9K',
    avgDuration: '1–3 min',
    accent: 'from-blue-500 to-purple-600',
    badge: 'Fast Play',
    tags: ['Quick Match', 'Streak', 'Adaptive AI'],
    description:
      'Duel the cyber-core using glowing holo-relics. Play Best-of-5 series or Endless streak mode against a standard or pattern-reading AI.',
    instructions: [
      'Choose Rock, Paper, or Scissors to clash against the PLAYNEX AI.',
      'Rock crushes Scissors, Scissors slices Paper, Paper wraps Rock.',
      'Switch between Best of 5 (win 3 rounds) and Endless Streak mode.',
      'Hard AI adapts to your recent moves—mix up your strategy!',
    ],
  },
  {
    id: 'memory-match',
    slug: 'memory-match',
    title: 'Memory Card Matching',
    subtitle: 'Holodeck Flip Matrix',
    category: 'Brain',
    thumbnail: memoryImg,
    difficultySupport: ['easy', 'medium', 'hard'],
    rating: 4.8,
    playersCount: '15.6K',
    avgDuration: '2–4 min',
    accent: 'from-purple-500 to-blue-500',
    badge: 'Trending',
    tags: ['3D Flip', 'Focus', 'Timed'],
    description:
      'Uncover glowing cyber-emblems inside a 3D translucent card matrix. Match every pair with minimal moves and fast reflexes for a 3-star rating.',
    instructions: [
      'Click or tap two cards to flip them and reveal their neon gaming icons.',
      'Matched pairs stay locked open; mismatched cards flip back shortly.',
      'Pick Easy (6 pairs), Medium (8 pairs), or Hard (12 pairs).',
      'Fewer moves and faster completion award higher scores and star ratings.',
    ],
  },
  {
    id: 'game-2048',
    slug: 'game-2048',
    title: '2048 Puzzle',
    subtitle: 'Quantum Cube Fusion',
    category: 'Puzzle',
    thumbnail: game2048Img,
    difficultySupport: ['easy', 'medium', 'hard'],
    rating: 4.9,
    playersCount: '22.1K',
    avgDuration: '5–12 min',
    accent: 'from-cyan-400 to-indigo-600',
    badge: 'Top Rated',
    tags: ['Logic', 'Undo', 'Keyboard & Swipe'],
    description:
      'Slide glowing translucent energy cubes across the board. Merge matching values to reach the 2048 cube and chase limitless combo scores.',
    instructions: [
      'Use Arrow Keys, WASD, touch swipes, or direction buttons to slide tiles.',
      'When two tiles with the same number collide, they fuse into their sum.',
      'Choose Easy (5×5 grid), Medium (4×4 classic), or Hard (4×4 twin spawns).',
      'Use Undo to recover from missteps and try to hit 2048 or higher!',
    ],
  },
  {
    id: 'flappy-neon',
    slug: 'flappy-neon',
    title: 'Neon Glide',
    subtitle: 'Flappy Cyber-Drone',
    category: 'Arcade',
    thumbnail: flappyImg,
    difficultySupport: ['easy', 'medium', 'hard'],
    rating: 4.8,
    playersCount: '19.7K',
    avgDuration: '1–4 min',
    accent: 'from-cyan-500 to-fuchsia-600',
    badge: 'Hot',
    tags: ['Canvas', 'One-Button', 'Endless'],
    description:
      'Guide your thruster-powered cyber-drone between towering neon laser barriers in a sleek cyberpunk skyline. Precision timing is everything.',
    instructions: [
      'Press Space, Up Arrow, or click/tap the canvas to pulse thrusters upward.',
      'Fly smoothly through each glowing laser gate to earn points.',
      'Difficulty adjusts gap width, gravity, and scroll speed.',
      'Avoid the barrier pillars, skyline floor, and upper boundary.',
    ],
  },
  {
    id: 'number-guess',
    slug: 'number-guess',
    title: 'Number Guessing Game',
    subtitle: 'Cipher Vault Breaker',
    category: 'Puzzle',
    thumbnail: numberImg,
    difficultySupport: ['easy', 'medium', 'hard'],
    rating: 4.5,
    playersCount: '9.8K',
    avgDuration: '1–2 min',
    accent: 'from-blue-500 to-cyan-400',
    badge: 'Quick Brain',
    tags: ['Deduction', 'Hints', 'Vault'],
    description:
      'Crack the encrypted cyber-vault code before your attempts run out. Read thermal Hot/Cold signals and narrow down the exact target frequency.',
    instructions: [
      'Select Easy (1–50, 9 tries), Medium (1–100, 8 tries), or Hard (1–500, 10 tries).',
      'Enter a number and submit to receive High/Low and Hot/Cold feedback.',
      'Every remaining attempt left on completion boosts your final score.',
      'Review your visual attempt history range bar to deduce faster!',
    ],
  },
  {
    id: 'word-puzzle',
    slug: 'word-puzzle',
    title: 'Word Puzzle Game',
    subtitle: 'Neural Scramble Matrix',
    category: 'Brain',
    thumbnail: wordImg,
    difficultySupport: ['easy', 'medium', 'hard'],
    rating: 4.7,
    playersCount: '12.5K',
    avgDuration: '3–5 min',
    accent: 'from-fuchsia-500 to-cyan-500',
    badge: 'New',
    tags: ['Scramble', 'Clues', 'Timer'],
    description:
      'Unscramble gaming and sci-fi tech terms using interactive letter tiles and smart clues before the neural timer decays to zero.',
    instructions: [
      'Click scrambled letter tiles (or type on your keyboard) to build the word.',
      'Use the Hint button to reveal a letter at a small score cost.',
      'Chain consecutive solved words to grow your Streak multiplier.',
      'Solve 5 words per round to complete the session and bank a victory!',
    ],
  },
]

export function getGameBySlug(slug) {
  return GAMES.find((game) => game.slug === slug)
}

export function getGamesByCategory(category) {
  if (!category || category === 'all') return GAMES
  return GAMES.filter((game) => game.category.toLowerCase() === category.toLowerCase())
}
