import { Gamepad2, ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandLogo } from '../common/BrandLogo'

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#05060b]/90 mt-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <BrandLogo size="md" showTagline />
            <p className="text-sm text-slate-400 mt-4 leading-relaxed">
              The next-generation dark-mode online gaming hub. Play instant arcade, puzzle, and
              strategy classics directly in your browser.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-300">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              Frontend Demo Mode (LocalStorage)
            </div>
          </div>

          <div>
            <h4 className="font-display text-xs tracking-widest uppercase text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/explore" className="hover:text-cyan-300 transition-colors">
                  Explore Games
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-cyan-300 transition-colors">
                  Game Categories
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="hover:text-cyan-300 transition-colors">
                  Global Leaderboard
                </Link>
              </li>
              <li>
                <Link to="/tournaments" className="hover:text-cyan-300 transition-colors">
                  Tournaments
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs tracking-widest uppercase text-white mb-4">
              Player Hub
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/dashboard" className="hover:text-cyan-300 transition-colors">
                  Gaming Dashboard
                </Link>
              </li>
              <li>
                <Link to="/my-games" className="hover:text-cyan-300 transition-colors">
                  My Games
                </Link>
              </li>
              <li>
                <Link to="/achievements" className="hover:text-cyan-300 transition-colors">
                  Achievements
                </Link>
              </li>
              <li>
                <Link to="/history" className="hover:text-cyan-300 transition-colors">
                  Game History
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs tracking-widest uppercase text-white mb-4">
              Quick Launch
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/play/snake" className="hover:text-purple-300 transition-colors flex items-center gap-2">
                  <Gamepad2 className="w-3.5 h-3.5 text-cyan-400" /> Snake Game
                </Link>
              </li>
              <li>
                <Link to="/play/game-2048" className="hover:text-purple-300 transition-colors flex items-center gap-2">
                  <Gamepad2 className="w-3.5 h-3.5 text-purple-400" /> 2048 Puzzle
                </Link>
              </li>
              <li>
                <Link to="/play/flappy-neon" className="hover:text-purple-300 transition-colors flex items-center gap-2">
                  <Gamepad2 className="w-3.5 h-3.5 text-blue-400" /> Neon Glide
                </Link>
              </li>
              <li>
                <Link to="/play/memory-match" className="hover:text-purple-300 transition-colors flex items-center gap-2">
                  <Gamepad2 className="w-3.5 h-3.5 text-cyan-400" /> Memory Match
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} PLAYNEX Gaming Platform. All rights reserved.</p>
          <p>Demo accounts, scores, and tournament entries are stored locally in your browser.</p>
        </div>
      </div>
    </footer>
  )
}
