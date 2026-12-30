import { AnimatePresence, motion } from 'framer-motion'
import {
  Award,
  Compass,
  Grid2x2,
  Heart,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  Settings,
  Swords,
  Trophy,
  User,
  X,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useGameData } from '../../hooks/useGameData'
import { useToast } from '../../hooks/useToast'
import { Avatar } from '../common/Avatar'
import { BrandLogo } from '../common/BrandLogo'
import { ProgressBar } from '../common/ProgressBar'

const SIDEBAR_GROUPS = [
  {
    label: 'Command',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/my-games', label: 'My Games', icon: Heart },
      { to: '/achievements', label: 'Achievements', icon: Award },
      { to: '/history', label: 'Game History', icon: History },
    ],
  },
  {
    label: 'Arena',
    items: [
      { to: '/explore', label: 'Explore Games', icon: Compass },
      { to: '/categories', label: 'Categories', icon: Grid2x2 },
      { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
      { to: '/tournaments', label: 'Tournaments', icon: Swords },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/profile', label: 'My Profile', icon: User },
      { to: '/settings', label: 'Settings', icon: Settings },
      { to: '/', label: 'Home Page', icon: Home, end: true },
    ],
  },
]

function SidebarContent({ onClose }) {
  const { user, logout } = useAuth()
  const { stats } = useGameData()
  const { toast } = useToast()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.info('Session ended. See you back on the grid!')
    navigate('/')
  }

  return (
    <div className="h-full flex flex-col bg-[#080a14]/95 border-r border-white/10">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <BrandLogo size="sm" showTagline />
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Player Mini Card */}
      {user && (
        <div className="p-4 border-b border-white/10">
          <div className="glass-panel rounded-2xl p-3.5">
            <div className="flex items-center gap-3">
              <Avatar src={user.avatar} alt={user.username} size="sm" ring />
              <div className="min-w-0">
                <p className="text-sm font-heading font-bold text-white truncate">
                  {user.username}
                </p>
                <p className="text-[11px] text-cyan-300 font-medium">
                  LVL {stats.level} · {stats.levelInfo.title}
                </p>
              </div>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                <span>XP Progress</span>
                <span className="text-cyan-300">
                  {stats.levelInfo.currentXp}/{stats.levelInfo.xpForNext}
                </span>
              </div>
              <ProgressBar value={stats.levelInfo.progressPercent} max={100} className="h-1.5" />
            </div>
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {SIDEBAR_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-[10px] font-display uppercase tracking-[0.2em] text-slate-500">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-heading transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-purple-600/25 via-blue-500/15 to-cyan-500/10 text-white border border-purple-500/35 shadow-[0_0_18px_rgba(168,85,247,0.14)]'
                        : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                    }`
                  }
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {user && (
        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-heading text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  )
}

export function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative z-10 w-72 max-w-[84vw] h-full"
            >
              <SidebarContent onClose={onClose} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
