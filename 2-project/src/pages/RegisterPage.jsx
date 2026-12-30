import {
  AtSign,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  Mail,
  ShieldAlert,
  User,
  UserPlus,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Avatar } from '../components/common/Avatar'
import { BrandLogo } from '../components/common/BrandLogo'
import { Button } from '../components/common/Button'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { DEFAULT_AVATAR, PRESET_AVATARS } from '../utils/avatars'
import { getPasswordStrength, validateRegisterForm } from '../utils/validators'

export function RegisterPage() {
  const { register } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/dashboard'

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    avatar: DEFAULT_AVATAR,
  })
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const strength = getPasswordStrength(form.password)

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload a valid image file.')
      return
    }
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error('Please choose an image smaller than 1.5 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setForm((prev) => ({ ...prev, avatar: reader.result }))
      toast.success('Profile picture uploaded!')
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const validation = validateRegisterForm(form)
    if (Object.keys(validation).length > 0) {
      setErrors(validation)
      return
    }
    setErrors({})
    setSubmitting(true)
    setTimeout(() => {
      const res = register(form)
      setSubmitting(false)
      if (!res.ok) {
        setErrors({ form: res.error })
        toast.error(res.error)
        return
      }
      toast.success(`Welcome to PLAYNEX, ${res.user.username}!`)
      navigate(redirectTo, { replace: true })
    }, 320)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-10 bg-[#06070d] cyber-grid relative overflow-hidden">
      <div className="glow-orb w-96 h-96 bg-purple-600 -top-24 -right-24" />
      <div className="glow-orb w-96 h-96 bg-cyan-500 -bottom-24 -left-24" />

      <div className="relative z-10 w-full max-w-xl">
        <div className="flex justify-center mb-6">
          <Link to="/">
            <BrandLogo size="lg" showTagline />
          </Link>
        </div>

        <div className="glass-panel neon-border rounded-3xl p-7 sm:p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-display font-extrabold text-white tracking-wide">
              CREATE PLAYER ID
            </h1>
            <p className="text-xs text-slate-400 mt-1.5">
              Save scores, unlock 16 achievements, and climb the leaderboard
            </p>
          </div>

          <div className="mb-5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5 text-[11px] text-amber-200/90">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Frontend Demo Registration: accounts are saved locally in LocalStorage for demo use
              only.
            </span>
          </div>

          {errors.form && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Avatar Picker */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <Avatar src={form.avatar} alt="Selected avatar" size="lg" ring />
                <div className="flex-1">
                  <p className="text-xs font-heading font-semibold text-white mb-2">
                    Profile Picture
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {PRESET_AVATARS.map((av) => (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, avatar: av.src }))}
                        className={`w-9 h-9 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                          form.avatar === av.src
                            ? 'border-cyan-400 scale-110 shadow-[0_0_12px_rgba(34,211,238,0.45)]'
                            : 'border-white/10 hover:border-purple-400'
                        }`}
                        title={av.label}
                      >
                        <img src={av.src} alt={av.label} className="w-full h-full object-cover" />
                      </button>
                    ))}
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-xs text-cyan-200 cursor-pointer transition-colors">
                      <ImagePlus className="w-3.5 h-3.5" /> Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-heading font-semibold text-slate-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                    placeholder="Alex Mercer"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-slate-600"
                  />
                </div>
                {errors.fullName && <p className="text-xs text-rose-400 mt-1">{errors.fullName}</p>}
              </div>

              <div>
                <label className="block text-xs font-heading font-semibold text-slate-300 mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <AtSign className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={form.username}
                    onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                    placeholder="CyberPilot"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-slate-600"
                  />
                </div>
                {errors.username && <p className="text-xs text-rose-400 mt-1">{errors.username}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-heading font-semibold text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="pilot@playnex.gg"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-slate-600"
                />
              </div>
              {errors.email && <p className="text-xs text-rose-400 mt-1">{errors.email}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-heading font-semibold text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Min 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-slate-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300 cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {form.password && (
                  <div className="mt-1.5">
                    <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full transition-all ${strength.color}`}
                        style={{ width: `${strength.percent}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">Strength: {strength.label}</p>
                  </div>
                )}
                {errors.password && <p className="text-xs text-rose-400 mt-1">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-xs font-heading font-semibold text-slate-300 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                    placeholder="Repeat password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-slate-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300 cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-rose-400 mt-1">{errors.confirmPassword}</p>
                )}
              </div>
            </div>

            <Button type="submit" disabled={submitting} icon={UserPlus} size="lg" className="w-full mt-2">
              {submitting ? 'Creating Account...' : 'Create Account & Enter Arena'}
            </Button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-6">
            Already have a PLAYNEX ID?{' '}
            <Link
              to="/login"
              state={{ from: redirectTo }}
              className="text-cyan-300 hover:text-purple-300 font-semibold"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
