import { Eye, EyeOff, KeyRound, Lock, LogIn, ShieldAlert, Sparkles, User } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BrandLogo } from '../components/common/BrandLogo'
import { Button } from '../components/common/Button'
import { Modal } from '../components/common/Modal'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { STORAGE_KEYS, safeGetJSON } from '../utils/storage'
import { validateLoginForm } from '../utils/validators'

export function LoginPage() {
  const { login, loginDemo } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/dashboard'
  const redirectedFromGame = redirectTo.startsWith('/play/')

  const [identifier, setIdentifier] = useState(() => safeGetJSON(STORAGE_KEYS.REMEMBER_ME, '') || '')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotStatus, setForgotStatus] = useState(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    const validation = validateLoginForm({ identifier, password })
    if (Object.keys(validation).length > 0) {
      setErrors(validation)
      return
    }
    setErrors({})
    setSubmitting(true)
    setTimeout(() => {
      const res = login({ identifier, password, rememberMe })
      setSubmitting(false)
      if (!res.ok) {
        setErrors({ form: res.error })
        toast.error(res.error)
        return
      }
      toast.success(`Welcome back, ${res.user.username}!`)
      navigate(redirectTo, { replace: true })
    }, 320)
  }

  const handleDemoLogin = () => {
    const res = loginDemo()
    if (res.ok) {
      toast.success('Signed in with demo pilot account!')
      navigate(redirectTo, { replace: true })
    }
  }

  const handleForgotSubmit = (e) => {
    e.preventDefault()
    if (!forgotEmail.trim()) return
    setForgotStatus(
      `Demo Reset UI: In production, a reset link would be sent to ${forgotEmail.trim()}. Since this is a LocalStorage demo, you can register a new account or use the Quick Demo Login button.`
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#06070d] cyber-grid relative overflow-hidden">
      <div className="glow-orb w-96 h-96 bg-purple-600 -top-24 -left-24" />
      <div className="glow-orb w-96 h-96 bg-cyan-500 -bottom-24 -right-24" />

      <div className="relative z-10 w-full max-w-md">
        <div className="flex justify-center mb-7">
          <Link to="/">
            <BrandLogo size="lg" showTagline />
          </Link>
        </div>

        <div className="glass-panel neon-border rounded-3xl p-7 sm:p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-display font-extrabold text-white tracking-wide">
              PLAYER LOGIN
            </h1>
            <p className="text-xs text-slate-400 mt-1.5">
              Access your dashboard, saved scores, and achievements
            </p>
          </div>

          {redirectedFromGame && (
            <div className="mb-4 p-3 rounded-xl bg-cyan-500/12 border border-cyan-400/35 flex items-start gap-2.5 text-xs text-cyan-100">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-cyan-300" />
              <span>
                Please <strong>sign in</strong> or <strong>register a new account</strong> to play
                this game and track your scores, XP &amp; achievements.
              </span>
            </div>
          )}

          <div className="mb-5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5 text-[11px] text-amber-200/90">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Frontend Demo Auth: credentials are stored locally in your browser&apos;s LocalStorage
              (not production-secure).
            </span>
          </div>

          {errors.form && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-heading font-semibold text-slate-300 mb-1.5">
                Email or Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter email or username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-slate-600"
                />
              </div>
              {errors.identifier && <p className="text-xs text-rose-400 mt-1">{errors.identifier}</p>}
            </div>

            <div>
              <label className="block text-xs font-heading font-semibold text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-slate-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-400 mt-1">{errors.password}</p>}
            </div>

            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-white/20 bg-white/5 accent-purple-500"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => {
                  setForgotStatus(null)
                  setForgotOpen(true)
                }}
                className="text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <Button type="submit" disabled={submitting} icon={LogIn} className="w-full" size="lg">
              {submitting ? 'Authenticating...' : 'Sign In'}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-[11px] text-slate-500 uppercase tracking-widest">
            <span className="h-px flex-1 bg-white/10" />
            or
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <Button
            variant="cyan"
            icon={Sparkles}
            onClick={handleDemoLogin}
            className="w-full"
            size="md"
          >
            Quick Demo Login (NeonPilot)
          </Button>

          <p className="text-center text-xs text-slate-400 mt-6">
            New to PLAYNEX?{' '}
            <Link
              to="/register"
              state={{ from: redirectTo }}
              className="text-purple-300 hover:text-cyan-300 font-semibold"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>

      {/* Forgot Password UI Modal */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Password Recovery"
        subtitle="Demo frontend recovery interface"
      >
        <form onSubmit={handleForgotSubmit} className="space-y-4">
          <div className="relative">
            <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="Enter your registered email"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white"
            />
          </div>
          {forgotStatus && (
            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-400/35 text-xs text-cyan-200 leading-relaxed">
              {forgotStatus}
            </div>
          )}
          <Button type="submit" className="w-full">
            Send Recovery Instructions
          </Button>
        </form>
      </Modal>
    </div>
  )
}
