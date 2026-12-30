import {
  ArrowLeft,
  Heart,
  HelpCircle,
  Info,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { GlassCard } from '../components/common/GlassCard'
import { GameCard } from '../components/games/GameCard'
import { GameInstructionsModal } from '../components/games/GameInstructionsModal'
import { PublicLayout } from '../components/layout/MainLayout'
import { FlappyNeonGame } from '../games/FlappyNeonGame'
import { Game2048 } from '../games/Game2048'
import { MemoryMatchGame } from '../games/MemoryMatchGame'
import { NumberGuessGame } from '../games/NumberGuessGame'
import { RockPaperScissorsGame } from '../games/RockPaperScissorsGame'
import { SnakeGame } from '../games/SnakeGame'
import { TicTacToeGame } from '../games/TicTacToeGame'
import { WordPuzzleGame } from '../games/WordPuzzleGame'
import { useAuth } from '../hooks/useAuth'
import { useGameData } from '../hooks/useGameData'
import { useToast } from '../hooks/useToast'
import { GAMES, getGameBySlug } from '../utils/gamesData'

const GAME_COMPONENTS = {
  snake: SnakeGame,
  'tic-tac-toe': TicTacToeGame,
  'rock-paper-scissors': RockPaperScissorsGame,
  'memory-match': MemoryMatchGame,
  'game-2048': Game2048,
  'flappy-neon': FlappyNeonGame,
  'number-guess': NumberGuessGame,
  'word-puzzle': WordPuzzleGame,
}

export function PlayGamePage() {
  const { slug } = useParams()
  const game = getGameBySlug(slug)
  const { isAuthenticated } = useAuth()
  const { data, settings, updateSettings, recordGameResult, toggleFavorite, playSound } =
    useGameData()
  const { toast } = useToast()

  const [difficulty, setDifficulty] = useState(settings.defaultDifficulty || 'medium')
  const [helpOpen, setHelpOpen] = useState(false)
  const [lastResult, setLastResult] = useState(null)

  useEffect(() => {
    setLastResult(null)
    window.scrollTo(0, 0)
  }, [slug])

  const handleComplete = useCallback(
    ({ score, won, durationSec, details }) => {
      if (!game) return
      const res = recordGameResult({
        gameSlug: game.slug,
        score,
        won,
        difficulty,
        durationSec,
        details,
      })
      setLastResult(res)
      if (isAuthenticated) {
        toast.success(
          res.isNewBest
            ? `New Best Score: ${score} pts! (+${res.xpEarned} XP)`
            : `Session saved: ${score} pts (+${res.xpEarned} XP)`,
          res.isNewBest ? 'New Record!' : 'Score Saved'
        )
      }
    },
    [difficulty, game, isAuthenticated, recordGameResult, toast]
  )

  if (!game || !GAME_COMPONENTS[game.slug]) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto px-4 py-20">
          <EmptyState
            icon={Info}
            title="Game Not Found"
            description="The arena you requested doesn't exist. Choose from our 8 playable games."
            action={
              <Link to="/explore">
                <Button>Back to Explore Games</Button>
              </Link>
            }
          />
        </div>
      </PublicLayout>
    )
  }

  const ActiveGame = GAME_COMPONENTS[game.slug]
  const isFav = (data.favorites || []).includes(game.slug)
  const bestScore = data.bestScores?.[game.slug] || 0
  const related = GAMES.filter((g) => g.slug !== game.slug).slice(0, 4)

  return (
    <PublicLayout>
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Link to="/explore">
              <Button variant="secondary" size="sm" icon={ArrowLeft}>
                Library
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-display font-extrabold text-white">
                  {game.title}
                </h1>
                <Badge variant="cyan">{game.category}</Badge>
              </div>
              <p className="text-xs text-slate-400">{game.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Difficulty Selector */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
              {game.difficultySupport.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => {
                    setDifficulty(lvl)
                    playSound('click')
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-heading font-semibold capitalize transition-all cursor-pointer ${
                    difficulty === lvl
                      ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <Button
              variant="secondary"
              size="sm"
              icon={settings.soundEnabled ? Volume2 : VolumeX}
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              aria-label="Toggle sound"
            />
            <Button
              variant={isFav ? 'danger' : 'secondary'}
              size="sm"
              icon={Heart}
              onClick={() => toggleFavorite(game.slug)}
            >
              {isFav ? 'Saved' : 'Favourite'}
            </Button>
            <Button variant="cyan" size="sm" icon={HelpCircle} onClick={() => setHelpOpen(true)}>
              Instructions
            </Button>
          </div>
        </div>

        {/* Game Arena Container */}
        <GlassCard glow className="p-5 sm:p-8 mb-8">
          <ActiveGame
            difficulty={difficulty}
            bestScore={bestScore}
            onGameComplete={handleComplete}
            playSound={playSound}
          />
        </GlassCard>

        {/* Session Feedback & Quick Info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          <GlassCard className="p-5 lg:col-span-2">
            <h3 className="text-sm font-display uppercase tracking-widest text-cyan-300 mb-3">
              Mission Briefing & Controls
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed mb-4">{game.description}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-300">
              {game.instructions.map((step, idx) => (
                <li
                  key={idx}
                  className="p-3 rounded-xl bg-white/[0.03] border border-white/8 flex items-start gap-2"
                >
                  <span className="w-5 h-5 rounded-md bg-purple-500/20 text-purple-300 font-display font-bold text-[10px] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </GlassCard>

          <GlassCard className="p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-display uppercase tracking-widest text-amber-300 flex items-center gap-1.5 mb-4">
                <Trophy className="w-4 h-4" /> Arena Telemetry
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Personal Best</span>
                  <span className="font-display font-bold text-amber-300">{bestScore} pts</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Selected Mode</span>
                  <span className="capitalize font-semibold text-cyan-300">{difficulty}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Avg Duration</span>
                  <span className="text-slate-200">{game.avgDuration}</span>
                </div>
                {lastResult && (
                  <div className="pt-3 border-t border-white/10">
                    <p className="text-xs text-emerald-300 font-semibold">
                      Last Run: {lastResult.entry.score} pts (+{lastResult.xpEarned} XP)
                    </p>
                  </div>
                )}
              </div>
            </div>
            <Link to="/leaderboard" className="mt-5">
              <Button variant="secondary" size="sm" className="w-full" icon={Trophy}>
                View Leaderboard
              </Button>
            </Link>
          </GlassCard>
        </div>

        {/* More Games */}
        <h2 className="text-xl font-display font-bold text-white mb-5">More Games to Play</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {related.map((g, i) => (
            <GameCard key={g.id} game={g} index={i} />
          ))}
        </div>
      </div>

      <GameInstructionsModal
        game={game}
        isOpen={helpOpen}
        onClose={() => setHelpOpen(false)}
      />
    </PublicLayout>
  )
}
