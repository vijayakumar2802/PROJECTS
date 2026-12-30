import { motion } from 'framer-motion'
import { Heart, Lock, Play, Star, Trophy, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useGameData } from '../../hooks/useGameData'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'

export function GameCard({ game, index = 0 }) {
  const { isAuthenticated } = useAuth()
  const { data, toggleFavorite } = useGameData()
  const isFav = isAuthenticated && (data.favorites || []).includes(game.slug)
  const bestScore = isAuthenticated ? data.bestScores?.[game.slug] || 0 : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.05, 0.35) }}
      className="group glass-panel glass-panel-hover rounded-2xl overflow-hidden flex flex-col h-full"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#090c18]">
        <img
          src={game.thumbnail}
          alt={game.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c16] via-[#0a0c16]/25 to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <Badge variant={game.category === 'Arcade' ? 'cyan' : game.category === 'Strategy' ? 'purple' : 'blue'}>
            {game.category}
          </Badge>
          <button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              toggleFavorite(game.slug)
            }}
            className={`w-8 h-8 rounded-xl backdrop-blur-md border flex items-center justify-center transition-all cursor-pointer ${
              isFav
                ? 'bg-rose-500/25 border-rose-400/50 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.35)]'
                : 'bg-black/45 border-white/15 text-slate-300 hover:text-rose-300 hover:border-rose-400/40'
            }`}
            aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom overlay meta */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-sm text-amber-300 font-semibold border border-white/10">
            <Star className="w-3 h-3 fill-amber-300" /> {game.rating}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-sm text-slate-200 border border-white/10">
            <Users className="w-3 h-3 text-cyan-300" /> {game.playersCount}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-heading font-bold text-base text-white group-hover:text-cyan-200 transition-colors">
              {game.title}
            </h3>
            <p className="text-xs text-purple-300/90 mt-0.5">{game.subtitle}</p>
          </div>
          {bestScore > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 px-2 py-1 rounded-lg shrink-0">
              <Trophy className="w-3 h-3" /> {bestScore}
            </span>
          )}
        </div>

        <p className="text-xs text-slate-400 mt-2.5 line-clamp-2 leading-relaxed flex-1">
          {game.description}
        </p>

        <div className="mt-4 pt-3 border-t border-white/8 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {game.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-slate-400 border border-white/8"
              >
                {tag}
              </span>
            ))}
          </div>
          {isAuthenticated ? (
            <Link to={`/play/${game.slug}`}>
              <Button size="sm" icon={Play}>
                Play Now
              </Button>
            </Link>
          ) : (
            <Link to="/login" state={{ from: `/play/${game.slug}` }}>
              <Button size="sm" variant="cyan" icon={Lock}>
                Login to Play
              </Button>
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  )
}
