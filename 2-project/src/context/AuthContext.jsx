import { createContext, useCallback, useEffect, useState } from 'react'
import { DEFAULT_AVATAR } from '../utils/avatars'
import { STORAGE_KEYS, generateId, safeGetJSON, safeRemove, safeSetJSON } from '../utils/storage'

export const AuthContext = createContext(null)

function getStoredUsers() {
  const users = safeGetJSON(STORAGE_KEYS.USERS, [])
  return Array.isArray(users) ? users : []
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => getStoredUsers())
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      const session =
        safeGetJSON(STORAGE_KEYS.SESSION, null) ||
        (() => {
          try {
            const raw = window.sessionStorage.getItem(STORAGE_KEYS.SESSION)
            return raw ? JSON.parse(raw) : null
          } catch {
            return null
          }
        })()

      if (session?.userId) {
        const currentUsers = getStoredUsers()
        const found = currentUsers.find((u) => u.id === session.userId)
        if (found) {
          setUsers(currentUsers)
          setUser(found)
        } else {
          safeRemove(STORAGE_KEYS.SESSION)
        }
      }
      setIsLoading(false)
    }, 280)

    return () => clearTimeout(timer)
  }, [])

  const persistSession = useCallback((userId, remember = true) => {
    const payload = { userId, loggedInAt: new Date().toISOString(), remember }
    if (remember) {
      safeSetJSON(STORAGE_KEYS.SESSION, payload)
      try {
        window.sessionStorage.removeItem(STORAGE_KEYS.SESSION)
      } catch {
        // ignore
      }
    } else {
      safeRemove(STORAGE_KEYS.SESSION)
      try {
        window.sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(payload))
      } catch {
        // ignore
      }
    }
  }, [])

  const register = useCallback(
    ({ fullName, username, email, password, avatar }) => {
      const existingUsers = getStoredUsers()
      const cleanEmail = email.trim().toLowerCase()
      const cleanUsername = username.trim()

      if (existingUsers.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: 'An account with this email already exists.' }
      }
      if (existingUsers.some((u) => u.username.toLowerCase() === cleanUsername.toLowerCase())) {
        return { ok: false, error: 'That username is already taken.' }
      }

      const newUser = {
        id: generateId('usr'),
        fullName: fullName.trim(),
        username: cleanUsername,
        email: cleanEmail,
        password,
        avatar: avatar || DEFAULT_AVATAR,
        bio: 'Ready to dominate the PLAYNEX grid.',
        createdAt: new Date().toISOString(),
      }

      const updated = [...existingUsers, newUser]
      safeSetJSON(STORAGE_KEYS.USERS, updated)
      setUsers(updated)
      setUser(newUser)
      persistSession(newUser.id, true)
      return { ok: true, user: newUser }
    },
    [persistSession]
  )

  const login = useCallback(
    ({ identifier, password, rememberMe = true }) => {
      const existingUsers = getStoredUsers()
      const needle = identifier.trim().toLowerCase()
      const matched = existingUsers.find(
        (u) => u.email.toLowerCase() === needle || u.username.toLowerCase() === needle
      )

      if (!matched) {
        return { ok: false, error: 'No account found matching that email or username.' }
      }
      if (matched.password !== password) {
        return { ok: false, error: 'Incorrect password. Please try again.' }
      }

      setUsers(existingUsers)
      setUser(matched)
      persistSession(matched.id, rememberMe)
      if (rememberMe) {
        safeSetJSON(STORAGE_KEYS.REMEMBER_ME, identifier.trim())
      } else {
        safeRemove(STORAGE_KEYS.REMEMBER_ME)
      }
      return { ok: true, user: matched }
    },
    [persistSession]
  )

  const loginDemo = useCallback(() => {
    const existingUsers = getStoredUsers()
    const demoEmail = 'pilot@playnex.gg'
    let demoUser = existingUsers.find((u) => u.email.toLowerCase() === demoEmail)

    if (!demoUser) {
      demoUser = {
        id: 'usr_demo_pilot',
        fullName: 'Alex Mercer',
        username: 'NeonPilot',
        email: demoEmail,
        password: 'password123',
        avatar: DEFAULT_AVATAR,
        bio: 'Exploring every arena across PLAYNEX.',
        createdAt: new Date().toISOString(),
      }
      const updated = [...existingUsers, demoUser]
      safeSetJSON(STORAGE_KEYS.USERS, updated)
      setUsers(updated)
    }

    setUser(demoUser)
    persistSession(demoUser.id, true)
    return { ok: true, user: demoUser }
  }, [persistSession])

  const logout = useCallback(() => {
    setUser(null)
    safeRemove(STORAGE_KEYS.SESSION)
    try {
      window.sessionStorage.removeItem(STORAGE_KEYS.SESSION)
    } catch {
      // ignore
    }
  }, [])

  const updateProfile = useCallback(
    ({ fullName, username, avatar, bio }) => {
      if (!user) return { ok: false, error: 'You must be logged in.' }
      const existingUsers = getStoredUsers()
      const cleanUsername = username ? username.trim() : user.username

      const duplicate = existingUsers.some(
        (u) => u.id !== user.id && u.username.toLowerCase() === cleanUsername.toLowerCase()
      )
      if (duplicate) {
        return { ok: false, error: 'Username is already taken by another local account.' }
      }

      const updatedUser = {
        ...user,
        fullName: fullName !== undefined ? fullName.trim() : user.fullName,
        username: cleanUsername,
        avatar: avatar !== undefined ? avatar : user.avatar,
        bio: bio !== undefined ? bio.trim() : user.bio,
      }

      const updatedUsers = existingUsers.map((u) => (u.id === user.id ? updatedUser : u))
      safeSetJSON(STORAGE_KEYS.USERS, updatedUsers)
      setUsers(updatedUsers)
      setUser(updatedUser)
      return { ok: true, user: updatedUser }
    },
    [user]
  )

  const changePassword = useCallback(
    (newPassword) => {
      if (!user) return { ok: false, error: 'You must be logged in.' }
      const existingUsers = getStoredUsers()
      const updatedUser = { ...user, password: newPassword }
      const updatedUsers = existingUsers.map((u) => (u.id === user.id ? updatedUser : u))
      safeSetJSON(STORAGE_KEYS.USERS, updatedUsers)
      setUsers(updatedUsers)
      setUser(updatedUser)
      return { ok: true }
    },
    [user]
  )

  const deleteAccount = useCallback(() => {
    if (!user) return
    const existingUsers = getStoredUsers()
    const filtered = existingUsers.filter((u) => u.id !== user.id)
    safeSetJSON(STORAGE_KEYS.USERS, filtered)
    setUsers(filtered)

    const allData = safeGetJSON(STORAGE_KEYS.GAME_DATA, {})
    if (allData && allData[user.id]) {
      delete allData[user.id]
      safeSetJSON(STORAGE_KEYS.GAME_DATA, allData)
    }

    logout()
  }, [user, logout])

  return (
    <AuthContext.Provider
      value={{
        user,
        users,
        isAuthenticated: Boolean(user),
        isLoading,
        register,
        login,
        loginDemo,
        logout,
        updateProfile,
        changePassword,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
