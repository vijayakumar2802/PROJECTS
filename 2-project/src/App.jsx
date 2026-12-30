import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/common/ProtectedRoute'
import { ToastContainer } from './components/common/ToastContainer'
import { AuthProvider } from './context/AuthContext'
import { GameDataProvider } from './context/GameDataContext'
import { ToastProvider } from './context/ToastContext'
import { AchievementsPage } from './pages/AchievementsPage'
import { DashboardPage } from './pages/DashboardPage'
import { ExploreGamesPage } from './pages/ExploreGamesPage'
import { GameCategoriesPage } from './pages/GameCategoriesPage'
import { GameHistoryPage } from './pages/GameHistoryPage'
import { HomePage } from './pages/HomePage'
import { LeaderboardPage } from './pages/LeaderboardPage'
import { LoginPage } from './pages/LoginPage'
import { MyGamesPage } from './pages/MyGamesPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PlayGamePage } from './pages/PlayGamePage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'
import { SettingsPage } from './pages/SettingsPage'
import { TournamentsPage } from './pages/TournamentsPage'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <GameDataProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/explore" element={<ExploreGamesPage />} />
              <Route path="/categories" element={<GameCategoriesPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/tournaments" element={<TournamentsPage />} />

              {/* Protected Game, Dashboard & Player Routes */}
              <Route
                path="/play/:slug"
                element={
                  <ProtectedRoute>
                    <PlayGamePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-games"
                element={
                  <ProtectedRoute>
                    <MyGamesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/achievements"
                element={
                  <ProtectedRoute>
                    <AchievementsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/history"
                element={
                  <ProtectedRoute>
                    <GameHistoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <ToastContainer />
          </GameDataProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
