import { AnimatePresence, motion } from 'framer-motion'
import {
  Award,
  ChevronDown,
  Compass,
  Grid2x2,
  Heart,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Swords,
  Trophy,
  User,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useGameData } from '../../hooks/useGameData'
import { useToast } from '../../hooks/useToast'
import { Avatar } from '../common/Avatar'
import { BrandLogo } from '../common/BrandLogo'
import { Button } from '../common/Button'

const PUBLIC_NAV = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/categories', label: 'Categories', icon: Grid2x2 },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/tournaments', label: 'Tournaments', icon: Swords },
]

const USER_MENU = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/my-games', label: 'My Games', icon: Heart },
  { to: '/achievements', label: 'Achievements', icon: Award },
  { to: '/history', label: 'Game History', icon: History },
  { to: '/profile', label: 'My Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Navbar({ onOpenSidebar, showSidebarButton = false }) {
  const { user, isAuthenticated, logout } = useAuth()
  const { stats } = useGameData()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const handleLogout = () => {
    setMenuOpen(false)
    setMobileNavOpen(false)
    logout()
    toast.info('You have been logged out safely.')
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#06070d]/78 backdrop-blur-xl">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {showSidebarButton && (
            <button
              onClick={onOpenSidebar}
              className="lg:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <Link to="/" className={showSidebarButton ? 'lg:hidden shrink-0' : 'shrink-0'}>
            <BrandLogo size="sm" />
          </Link>
        </div>

        {/* Desktop Nav */}
        {!showSidebarButton && (
        <nav className="hidden lg:flex items-center gap-1">
          {PUBLIC_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl text-sm font-heading font-medium transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-purple-500/18 text-white border border-purple-500/35 shadow-[0_0_18px_rgba(168,85,247,0.18)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`
              }
            >
              <item.icon className="w-3.5 h-3.5 opacity-80" />
              {item.label}
            </NavLink>
          ))}
          {isAuthenticated && (
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl text-sm font-heading font-medium transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-cyan-500/18 text-cyan-100 border border-cyan-400/40'
                    : 'text-cyan-300 hover:text-white hover:bg-cyan-500/10 border border-transparent'
                }`
              }
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard
            </NavLink>
          )}
        </nav>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-400/40 transition-all cursor-pointer"
              >
                <Avatar src={user.avatar} alt={user.username} size="xs" ring />
                <div className="hidden sm:flex flex-col items-start leading-tight">
                  <span className="text-xs font-heading font-semibold text-white">
                    {user.username}
                  </span>
                  <span className="text-[10px] text-cyan-300">LVL {stats.level}</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2.5 w-60 glass-panel neon-border rounded-2xl p-2 z-50"
                    >
                      <div className="px-3 py-2.5 border-b border-white/10 mb-1.5">
                        <p className="text-sm font-heading font-bold text-white truncate">
                          {user.fullName}
                        </p>
                        <p className="text-xs text-slate-400 truncate">@{user.username}</p>
                        <p className="text-[11px] text-cyan-300 mt-1">
                          {stats.levelInfo.title} · {stats.levelInfo.totalXp} XP
                        </p>
                      </div>
                      {USER_MENU.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/8 transition-colors"
                        >
                          <item.icon className="w-4 h-4 text-purple-300" />
                          {item.label}
                        </Link>
                      ))}
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 mt-1 border-t border-white/10 pt-2.5 rounded-xl text-sm text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Join Free</Button>
              </Link>
            </div>
          )}

          {!showSidebarButton && (
            <button
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Nav Drawer for Public Pages */}
      <AnimatePresence>
        {mobileNavOpen && !showSidebarButton && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden border-t border-white/10 bg-[#070812]/95"
          >
            <div className="p-4 flex flex-col gap-1.5">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileNavOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-heading ${
                      isActive
                        ? 'bg-purple-500/20 text-white border border-purple-500/35'
                        : 'text-slate-300 hover:bg-white/5'
                    }`
                  }
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              ))}
              {isAuthenticated ? (
                <>
                  <div className="my-2 border-t border-white/10" />
                  {USER_MENU.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileNavOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-slate-300 hover:bg-white/5"
                    >
                      <item.icon className="w-4 h-4 text-cyan-300" />
                      {item.label}
                    </Link>
                  ))}
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-rose-300 hover:bg-rose-500/10 text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 mt-3 pt-3 border-t border-white/10">
                  <Link to="/login" onClick={() => setMobileNavOpen(false)}>
                    <Button variant="secondary" className="w-full" size="sm">
                      Login
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileNavOpen(false)}>
                    <Button className="w-full" size="sm">
                      Register
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
