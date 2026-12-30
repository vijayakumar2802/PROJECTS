import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { ACHIEVEMENTS } from '../utils/achievements'
import { getGameBySlug } from '../utils/gamesData'
import { SAMPLE_LEADERBOARD_PLAYERS } from '../utils/leaderboardData'
import { soundFX } from '../utils/sound'
import { STORAGE_KEYS, generateId, safeGetJSON, safeSetJSON } from '../utils/storage'
import { INITIAL_TOURNAMENTS } from '../utils/tournamentsData'
import { calculateGameXp, calculateLevelFromXp } from '../utils/xp'
import { AuthContext } from './AuthContext'
import { ToastContext } from './ToastContext'

export const GameDataContext = createContext(null)

const DEFAULT_USER_DATA = {
  history: [],
  bestScores: {},
  favorites: ['snake', 'game-2048'],
  xp: 0,
  unlockedAchievements: [],
  registeredTournaments: [],
}

const DEFAULT_SETTINGS = {
  soundEnabled: true,
  reducedMotion: false,
  defaultDifficulty: 'medium',
  glowIntensity: 1,
  notifications: true,
}

function getAllGameData() {
  const data = safeGetJSON(STORAGE_KEYS.GAME_DATA, {})
  return data && typeof data === 'object' ? data : {}
}

export function GameDataProvider({ children }) {
  const { user, users } = useContext(AuthContext)
  const { toast } = useContext(ToastContext)

  const [allData, setAllData] = useState(() => getAllGameData())
  const [guestData, setGuestData] = useState(DEFAULT_USER_DATA)
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...(safeGetJSON(STORAGE_KEYS.SETTINGS, {}) || {}),
  }))

  const activeData = useMemo(() => {
    if (!user) return guestData
    return {
      ...DEFAULT_USER_DATA,
      ...(allData[user.id] || {}),
    }
  }, [user, allData, guestData])

  useEffect(() => {
    safeSetJSON(STORAGE_KEYS.SETTINGS, settings)
    document.documentElement.style.setProperty('--glow-intensity', String(settings.glowIntensity))
    if (settings.reducedMotion) {
      document.documentElement.classList.add('reduced-motion')
    } else {
      document.documentElement.classList.remove('reduced-motion')
    }
  }, [settings])

  const commitUserData = useCallback(
    (updater) => {
      if (!user) {
        setGuestData((prev) => updater(prev))
        return
      }
      setAllData((prev) => {
        const current = { ...DEFAULT_USER_DATA, ...(prev[user.id] || {}) }
        const nextUserData = updater(current)
        const updated = { ...prev, [user.id]: nextUserData }
        safeSetJSON(STORAGE_KEYS.GAME_DATA, updated)
        return updated
      })
    },
    [user]
  )

  const computeStats = useCallback((data) => {
    const history = data.history || []
    const bestScores = data.bestScores || {}
    const totalGames = history.length
    const totalWins = history.filter((item) => item.won).length
    const totalScore = history.reduce((sum, item) => sum + (item.score || 0), 0)
    const highestScore = Math.max(0, ...Object.values(bestScores), ...history.map((h) => h.score || 0))
    const uniqueGamesPlayed = new Set(history.map((h) => h.gameSlug)).size
    const levelInfo = calculateLevelFromXp(data.xp || 0)

    return {
      totalGames,
      totalWins,
      winRate: totalGames > 0 ? Math.round((totalWins / totalGames) * 100) : 0,
      totalScore,
      highestScore,
      uniqueGamesPlayed,
      bestScores,
      favoritesCount: (data.favorites || []).length,
      tournamentsCount: (data.registeredTournaments || []).length,
      level: levelInfo.level,
      levelInfo,
    }
  }, [])

  const stats = useMemo(() => computeStats(activeData), [activeData, computeStats])

  const recordGameResult = useCallback(
    ({ gameSlug, score = 0, won = false, difficulty = 'medium', durationSec = 0, details = '' }) => {
      const game = getGameBySlug(gameSlug)
      const gameTitle = game?.title || gameSlug
      const prevBest = activeData.bestScores[gameSlug] || 0
      const isNewBest = score > prevBest
      const xpEarned = calculateGameXp({ won, score, difficulty, isNewBest })

      const entry = {
        id: generateId('match'),
        gameSlug,
        gameTitle,
        score: Math.max(0, Math.round(score)),
        won: Boolean(won),
        difficulty,
        durationSec: Math.round(durationSec),
        xpEarned,
        details,
        timestamp: new Date().toISOString(),
      }

      const newlyUnlocked = []

      commitUserData((curr) => {
        const nextHistory = [entry, ...(curr.history || [])].slice(0, 120)
        const nextBest = {
          ...(curr.bestScores || {}),
          [gameSlug]: Math.max(curr.bestScores?.[gameSlug] || 0, entry.score),
        }
        let nextXp = (curr.xp || 0) + xpEarned
        const unlockedSet = new Set(curr.unlockedAchievements || [])

        const tempData = {
          ...curr,
          history: nextHistory,
          bestScores: nextBest,
          xp: nextXp,
        }
        const tempStats = computeStats(tempData)

        ACHIEVEMENTS.forEach((ach) => {
          if (!unlockedSet.has(ach.id) && ach.getProgress(tempStats) >= ach.target) {
            unlockedSet.add(ach.id)
            nextXp += ach.xpReward
            newlyUnlocked.push(ach)
          }
        })

        return {
          ...curr,
          history: nextHistory,
          bestScores: nextBest,
          xp: nextXp,
          unlockedAchievements: Array.from(unlockedSet),
        }
      })

      if (newlyUnlocked.length > 0 && settings.notifications) {
        if (settings.soundEnabled) soundFX.achievement()
        newlyUnlocked.forEach((ach, idx) => {
          setTimeout(() => {
            toast.achievement(`${ach.title} (+${ach.xpReward} XP)`)
          }, idx * 450)
        })
      }

      return { entry, isNewBest, xpEarned, newlyUnlocked }
    },
    [activeData.bestScores, commitUserData, computeStats, settings.notifications, settings.soundEnabled, toast]
  )

  const toggleFavorite = useCallback(
    (gameSlug) => {
      if (!user) {
        toast.error('Please sign in or register to save favourite games.')
        return
      }
      const isFav = (activeData.favorites || []).includes(gameSlug)
      const game = getGameBySlug(gameSlug)
      const nextFavsCount = isFav
        ? (activeData.favorites || []).length - 1
        : (activeData.favorites || []).length + 1
      const collector = ACHIEVEMENTS.find((a) => a.id === 'collector')
      const unlocksCollector =
        collector &&
        !(activeData.unlockedAchievements || []).includes(collector.id) &&
        nextFavsCount >= collector.target

      commitUserData((curr) => {
        const favs = new Set(curr.favorites || [])
        if (favs.has(gameSlug)) {
          favs.delete(gameSlug)
        } else {
          favs.add(gameSlug)
        }
        const nextFavs = Array.from(favs)
        const unlockedSet = new Set(curr.unlockedAchievements || [])
        let nextXp = curr.xp || 0
        if (collector && !unlockedSet.has(collector.id) && nextFavs.length >= collector.target) {
          unlockedSet.add(collector.id)
          nextXp += collector.xpReward
        }
        return {
          ...curr,
          favorites: nextFavs,
          unlockedAchievements: Array.from(unlockedSet),
          xp: nextXp,
        }
      })
      if (unlocksCollector && settings.notifications) {
        if (settings.soundEnabled) soundFX.achievement()
        toast.achievement(`${collector.title} (+${collector.xpReward} XP)`)
      }
      if (settings.soundEnabled) soundFX.click()
      toast.success(
        isFav ? `Removed ${game?.title || 'game'} from Favourites.` : `Added ${game?.title || 'game'} to Favourites.`
      )
    },
    [
      user,
      activeData.favorites,
      activeData.unlockedAchievements,
      commitUserData,
      settings.notifications,
      settings.soundEnabled,
      toast,
    ]
  )

  const toggleTournamentRegistration = useCallback(
    (tournamentId) => {
      if (!user) {
        toast.error('Please sign in to register for tournaments.')
        return false
      }
      const tournament = INITIAL_TOURNAMENTS.find((t) => t.id === tournamentId)
      if (!tournament || tournament.status === 'Completed') return false

      const isRegistered = (activeData.registeredTournaments || []).includes(tournamentId)
      const nextCount = isRegistered
        ? (activeData.registeredTournaments || []).length - 1
        : (activeData.registeredTournaments || []).length + 1
      const competitor = ACHIEVEMENTS.find((a) => a.id === 'competitor')
      const unlocksCompetitor =
        competitor &&
        !(activeData.unlockedAchievements || []).includes(competitor.id) &&
        nextCount >= competitor.target

      commitUserData((curr) => {
        const set = new Set(curr.registeredTournaments || [])
        if (set.has(tournamentId)) set.delete(tournamentId)
        else set.add(tournamentId)
        const nextList = Array.from(set)
        const unlockedSet = new Set(curr.unlockedAchievements || [])
        let nextXp = curr.xp || 0
        if (competitor && !unlockedSet.has(competitor.id) && nextList.length >= competitor.target) {
          unlockedSet.add(competitor.id)
          nextXp += competitor.xpReward
        }
        return {
          ...curr,
          registeredTournaments: nextList,
          unlockedAchievements: Array.from(unlockedSet),
          xp: nextXp,
        }
      })
      if (unlocksCompetitor && settings.notifications) {
        if (settings.soundEnabled) soundFX.achievement()
        toast.achievement(`${competitor.title} (+${competitor.xpReward} XP)`)
      }
      if (settings.soundEnabled) soundFX.win()
      toast.success(
        isRegistered
          ? `Withdrew from ${tournament.title}.`
          : `Registered for ${tournament.title}! Good luck, ${user.username}.`
      )
      return true
    },
    [
      user,
      activeData.registeredTournaments,
      activeData.unlockedAchievements,
      commitUserData,
      settings.notifications,
      settings.soundEnabled,
      toast,
    ]
  )

  const clearHistory = useCallback(() => {
    commitUserData((curr) => ({ ...curr, history: [] }))
    toast.success('Game history cleared.')
  }, [commitUserData, toast])

  const resetUserProgress = useCallback(() => {
    commitUserData(() => ({ ...DEFAULT_USER_DATA, favorites: [] }))
    toast.success('All gameplay stats, scores, and achievements reset.')
  }, [commitUserData, toast])

  const updateSettings = useCallback((partial) => {
    setSettings((prev) => ({ ...prev, ...partial }))
  }, [])

  const getLeaderboard = useCallback(
    (gameFilter = 'all') => {
      const localEntries = users.map((u) => {
        const uData = { ...DEFAULT_USER_DATA, ...(allData[u.id] || {}) }
        const uStats = computeStats(uData)
        return {
          id: u.id,
          username: u.username,
          fullName: u.fullName,
          avatar: u.avatar,
          totalScore: uStats.totalScore,
          wins: uStats.totalWins,
          gamesPlayed: uStats.totalGames,
          level: uStats.level,
          bestScores: uStats.bestScores,
          isSample: false,
          isCurrentUser: user?.id === u.id,
        }
      })

      const combined = [...SAMPLE_LEADERBOARD_PLAYERS, ...localEntries]
      const scored = combined.map((p) => ({
        ...p,
        displayScore: gameFilter === 'all' ? p.totalScore : p.bestScores?.[gameFilter] || 0,
      }))

      return scored
        .sort((a, b) => b.displayScore - a.displayScore || b.wins - a.wins)
        .slice(0, 10)
    },
    [users, allData, user, computeStats]
  )

  const playSound = useCallback(
    (name) => {
      if (settings.soundEnabled && soundFX[name]) {
        soundFX[name]()
      }
    },
    [settings.soundEnabled]
  )

  return (
    <GameDataContext.Provider
      value={{
        data: activeData,
        stats,
        settings,
        updateSettings,
        recordGameResult,
        toggleFavorite,
        toggleTournamentRegistration,
        clearHistory,
        resetUserProgress,
        getLeaderboard,
        playSound,
        tournaments: INITIAL_TOURNAMENTS,
      }}
    >
      {children}
    </GameDataContext.Provider>
  )
}
