import { Bell, Gauge, RotateCcw, Sparkles, Trash2, Volume2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { GlassCard } from '../components/common/GlassCard'
import { PageHeader } from '../components/common/PageHeader'
import { DashboardLayout } from '../components/layout/MainLayout'
import { useAuth } from '../hooks/useAuth'
import { useGameData } from '../hooks/useGameData'
import { useToast } from '../hooks/useToast'

function ToggleRow({ icon: Icon, title, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-white/8 last:border-0">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-cyan-300 shrink-0">
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <p className="text-sm font-heading font-semibold text-white">{title}</p>
          <p className="text-xs text-slate-400 mt-0.5">{description}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`w-12 h-6.5 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
          checked ? 'bg-gradient-to-r from-purple-600 to-cyan-500' : 'bg-slate-700'
        }`}
        aria-label={title}
      >
        <div
          className={`w-5.5 h-5.5 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-5.5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}

export function SettingsPage() {
  const { settings, updateSettings, resetUserProgress, playSound } = useGameData()
  const { deleteAccount } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const handleDelete = () => {
    if (window.confirm('Permanently delete your local demo account and all scores?')) {
      deleteAccount()
      toast.info('Local account removed.')
      navigate('/')
    }
  }

  return (
    <DashboardLayout>
      <PageHeader
        badge="Preferences"
        title="Settings"
        subtitle="Customize audio, default game difficulty, neon glow intensity, and local browser demo data."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <h3 className="text-base font-display font-bold text-white mb-2">Experience & Audio</h3>
          <ToggleRow
            icon={Volume2}
            title="Synthesized Sound Effects"
            description="Play retro cyber audio cues on clicks, scores, wins, and achievements."
            checked={settings.soundEnabled}
            onChange={(val) => {
              updateSettings({ soundEnabled: val })
              if (val) playSound('click')
            }}
          />
          <ToggleRow
            icon={Bell}
            title="Achievement Notifications"
            description="Show glowing toast popups when you unlock a new badge."
            checked={settings.notifications}
            onChange={(val) => updateSettings({ notifications: val })}
          />
          <ToggleRow
            icon={Sparkles}
            title="Reduced Motion"
            description="Minimize animations and transitions for comfort or performance."
            checked={settings.reducedMotion}
            onChange={(val) => updateSettings({ reducedMotion: val })}
          />
        </GlassCard>

        <GlassCard className="p-6 space-y-6">
          <div>
            <h3 className="text-base font-display font-bold text-white flex items-center gap-2 mb-3">
              <Gauge className="w-4 h-4 text-purple-300" /> Default Difficulty
            </h3>
            <p className="text-xs text-slate-400 mb-3">
              Automatically pre-selected whenever you launch a game.
            </p>
            <div className="grid grid-cols-3 gap-2">
              {['easy', 'medium', 'hard'].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => {
                    updateSettings({ defaultDifficulty: lvl })
                    toast.success(`Default difficulty set to ${lvl}.`)
                  }}
                  className={`py-2.5 rounded-xl text-xs font-heading font-semibold capitalize border cursor-pointer transition-all ${
                    settings.defaultDifficulty === lvl
                      ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white border-transparent'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-heading font-semibold text-white">
                Neon Glow Intensity
              </label>
              <span className="text-xs font-display text-cyan-300">
                {Math.round(settings.glowIntensity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.2"
              max="1.5"
              step="0.1"
              value={settings.glowIntensity}
              onChange={(e) => updateSettings({ glowIntensity: parseFloat(e.target.value) })}
              className="w-full accent-purple-500 cursor-pointer"
            />
          </div>
        </GlassCard>
      </div>

      {/* Danger Zone */}
      <GlassCard className="p-6 mt-6 border-rose-500/30">
        <h3 className="text-base font-display font-bold text-rose-300 mb-2">
          Local Demo Data Management
        </h3>
        <p className="text-xs text-slate-400 mb-5">
          All accounts, game scores, achievements, and tournament entries are saved locally in
          this browser&apos;s LocalStorage.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            size="sm"
            icon={RotateCcw}
            onClick={() => {
              if (window.confirm('Reset all scores, XP, history, and achievements for this profile?')) {
                resetUserProgress()
              }
            }}
          >
            Reset Gameplay Stats
          </Button>
          <Button variant="danger" size="sm" icon={Trash2} onClick={handleDelete}>
            Delete Local Account
          </Button>
        </div>
      </GlassCard>
    </DashboardLayout>
  )
}
