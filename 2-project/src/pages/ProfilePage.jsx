import { Award, ImagePlus, KeyRound, Save, ShieldAlert, Trophy, User } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../components/common/Avatar'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { GlassCard } from '../components/common/GlassCard'
import { PageHeader } from '../components/common/PageHeader'
import { DashboardLayout } from '../components/layout/MainLayout'
import { useAuth } from '../hooks/useAuth'
import { useGameData } from '../hooks/useGameData'
import { useToast } from '../hooks/useToast'
import { ACHIEVEMENTS } from '../utils/achievements'
import { PRESET_AVATARS } from '../utils/avatars'
import { formatDateTime, formatNumber } from '../utils/storage'
import { validatePasswordChange, validateProfileForm } from '../utils/validators'

export function ProfilePage() {
  const { user, updateProfile, changePassword } = useAuth()
  const { data, stats } = useGameData()
  const { toast } = useToast()

  const [profile, setProfile] = useState({
    fullName: user?.fullName || '',
    username: user?.username || '',
    bio: user?.bio || '',
    avatar: user?.avatar || PRESET_AVATARS[0].src,
  })
  const [profileErrors, setProfileErrors] = useState({})

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [pwErrors, setPwErrors] = useState({})

  const unlockedSet = new Set(data.unlockedAchievements || [])

  const handleUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.')
      return
    }
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error('Image must be under 1.5 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setProfile((p) => ({ ...p, avatar: reader.result }))
      toast.info('Preview updated — click Save Profile to apply.')
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProfile = (e) => {
    e.preventDefault()
    const errs = validateProfileForm(profile)
    if (Object.keys(errs).length > 0) {
      setProfileErrors(errs)
      return
    }
    setProfileErrors({})
    const res = updateProfile(profile)
    if (!res.ok) {
      toast.error(res.error)
      return
    }
    toast.success('Profile updated successfully!')
  }

  const handleChangePassword = (e) => {
    e.preventDefault()
    const errs = validatePasswordChange({ ...pwForm, storedPassword: user?.password })
    if (Object.keys(errs).length > 0) {
      setPwErrors(errs)
      return
    }
    setPwErrors({})
    const res = changePassword(pwForm.newPassword)
    if (res.ok) {
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast.success('Demo password updated in LocalStorage.')
    }
  }

  return (
    <DashboardLayout>
      <PageHeader
        badge="Player Identity"
        title="My Profile"
        subtitle="Manage your PLAYNEX profile picture, display identity, demo password, and review your lifetime stats."
      />

      {/* Profile Overview Header */}
      <GlassCard glow className="p-6 mb-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <Avatar src={profile.avatar} alt={user?.username} size="xl" ring />
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h2 className="text-2xl font-display font-extrabold text-white">{user?.fullName}</h2>
              <Badge variant="cyan">LVL {stats.level}</Badge>
            </div>
            <p className="text-sm text-purple-300">@{user?.username}</p>
            <p className="text-xs text-slate-400 mt-1">{user?.email}</p>
            <p className="text-[11px] text-slate-500 mt-1">
              Joined {formatDateTime(user?.createdAt)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10">
            <p className="text-xl font-display font-bold text-cyan-300">
              {formatNumber(stats.totalScore)}
            </p>
            <p className="text-[10px] uppercase text-slate-400 mt-0.5">Total Score</p>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10">
            <p className="text-xl font-display font-bold text-purple-300">{stats.totalGames}</p>
            <p className="text-[10px] uppercase text-slate-400 mt-0.5">Played</p>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10">
            <p className="text-xl font-display font-bold text-amber-300">{unlockedSet.size}</p>
            <p className="text-[10px] uppercase text-slate-400 mt-0.5">Badges</p>
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Edit Profile Form */}
        <GlassCard className="p-6 lg:col-span-2">
          <h3 className="text-base font-display font-bold text-white flex items-center gap-2 mb-5">
            <User className="w-4 h-4 text-cyan-300" /> Edit Profile Details
          </h3>

          <form onSubmit={handleSaveProfile} className="space-y-5">
            <div>
              <p className="text-xs font-heading font-semibold text-slate-300 mb-2">
                Update Profile Picture
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {PRESET_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setProfile((p) => ({ ...p, avatar: av.src }))}
                    className={`w-11 h-11 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                      profile.avatar === av.src
                        ? 'border-cyan-400 scale-110'
                        : 'border-white/10 hover:border-purple-400'
                    }`}
                  >
                    <img src={av.src} alt={av.label} className="w-full h-full object-cover" />
                  </button>
                ))}
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-xs text-cyan-200 cursor-pointer">
                  <ImagePlus className="w-4 h-4" /> Upload Image
                  <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-heading font-semibold text-slate-300 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) => setProfile((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white"
                />
                {profileErrors.fullName && (
                  <p className="text-xs text-rose-400 mt-1">{profileErrors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-heading font-semibold text-slate-300 mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={profile.username}
                  onChange={(e) => setProfile((p) => ({ ...p, username: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white"
                />
                {profileErrors.username && (
                  <p className="text-xs text-rose-400 mt-1">{profileErrors.username}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-heading font-semibold text-slate-300 mb-1.5">
                Player Bio
              </label>
              <textarea
                rows={3}
                value={profile.bio}
                onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white resize-none"
              />
            </div>

            <Button type="submit" icon={Save}>
              Save Profile Changes
            </Button>
          </form>
        </GlassCard>

        {/* Change Password (Demo) */}
        <GlassCard className="p-6">
          <h3 className="text-base font-display font-bold text-white flex items-center gap-2 mb-3">
            <KeyRound className="w-4 h-4 text-purple-300" /> Change Password
          </h3>
          <div className="mb-4 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2 text-[11px] text-amber-200/90">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>Demo interface: updates your password inside LocalStorage only.</span>
          </div>
          <form onSubmit={handleChangePassword} className="space-y-3.5">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Current Password</label>
              <input
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
              {pwErrors.currentPassword && (
                <p className="text-xs text-rose-400 mt-1">{pwErrors.currentPassword}</p>
              )}
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">New Password</label>
              <input
                type="password"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
              {pwErrors.newPassword && (
                <p className="text-xs text-rose-400 mt-1">{pwErrors.newPassword}</p>
              )}
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Confirm New Password</label>
              <input
                type="password"
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d1c] border border-white/15 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
              {pwErrors.confirmPassword && (
                <p className="text-xs text-rose-400 mt-1">{pwErrors.confirmPassword}</p>
              )}
            </div>
            <Button type="submit" variant="secondary" className="w-full">
              Update Demo Password
            </Button>
          </form>
        </GlassCard>
      </div>

      {/* Achievements & History Quick Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-display font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-300" /> Unlocked Badges
            </h3>
            <Link to="/achievements" className="text-xs text-cyan-300 hover:underline">
              View all →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {ACHIEVEMENTS.filter((a) => unlockedSet.has(a.id)).length === 0 ? (
              <p className="text-xs text-slate-400">
                No badges unlocked yet. Play games to earn your first trophy!
              </p>
            ) : (
              ACHIEVEMENTS.filter((a) => unlockedSet.has(a.id)).map((a) => (
                <Badge key={a.id} variant="amber">
                  {a.title}
                </Badge>
              ))
            )}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-display font-bold text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-cyan-300" /> Recent Matches
            </h3>
            <Link to="/history" className="text-xs text-cyan-300 hover:underline">
              Full history →
            </Link>
          </div>
          {(data.history || []).slice(0, 3).length === 0 ? (
            <p className="text-xs text-slate-400">No gameplay records yet.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {(data.history || []).slice(0, 3).map((h) => (
                <div key={h.id} className="flex justify-between items-center py-1.5 border-b border-white/5 last:border-0">
                  <span className="text-slate-200 font-semibold">{h.gameTitle}</span>
                  <span className="text-cyan-300 font-display font-bold">{h.score} pts</span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </DashboardLayout>
  )
}
