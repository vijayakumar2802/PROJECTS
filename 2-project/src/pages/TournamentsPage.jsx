import { Info, Swords, Trophy } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../components/common/PageHeader'
import { PublicLayout } from '../components/layout/MainLayout'
import { TournamentCard } from '../components/tournaments/TournamentCard'
import { TournamentModal } from '../components/tournaments/TournamentModal'
import { useGameData } from '../hooks/useGameData'

const STATUS_FILTERS = ['All', 'Live', 'Upcoming', 'Completed']

export function TournamentsPage() {
  const { tournaments, data, toggleTournamentRegistration } = useGameData()
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null)

  const registeredIds = new Set(data.registeredTournaments || [])
  const visible = tournaments.filter((t) => filter === 'All' || t.status === filter)

  return (
    <PublicLayout>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10">
        <PageHeader
          badge="Competitive Arena"
          title="Tournaments"
          subtitle="Compete in seasonal high-score cups and tactical brackets. Registrations are stored locally for your demo account."
        />

        <div className="mb-7 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3 text-xs sm:text-sm text-amber-200/90">
          <Info className="w-5 h-5 shrink-0 mt-0.5" />
          <span>
            <strong>Demo Data Notice:</strong> All tournament prize pools, credits, schedules, and
            sample participant rosters are simulated demo data for frontend showcase purposes.
          </span>
        </div>

        {/* Summary & Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((st) => (
              <button
                key={st}
                onClick={() => setFilter(st)}
                className={`px-4 py-2 rounded-xl text-xs font-heading font-semibold border cursor-pointer transition-all ${
                  filter === st
                    ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white border-transparent'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Swords className="w-4 h-4 text-cyan-300" />
              {registeredIds.size} Registered
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-300" />
              {tournaments.length} Events
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((tr) => (
            <TournamentCard
              key={tr.id}
              tournament={tr}
              isRegistered={registeredIds.has(tr.id)}
              onToggleRegister={toggleTournamentRegistration}
              onOpenDetails={setSelected}
            />
          ))}
        </div>

        <TournamentModal
          tournament={selected}
          isOpen={Boolean(selected)}
          onClose={() => setSelected(null)}
          isRegistered={selected ? registeredIds.has(selected.id) : false}
          onToggleRegister={toggleTournamentRegistration}
        />
      </div>
    </PublicLayout>
  )
}
