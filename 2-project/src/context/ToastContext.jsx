import { createContext, useCallback, useState } from 'react'
import { generateId } from '../utils/storage'

export const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback(
    ({ title, message, type = 'info', duration = 3800 }) => {
      const id = generateId('toast')
      setToasts((prev) => [...prev.slice(-4), { id, title, message, type }])
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration)
      }
      return id
    },
    [removeToast]
  )

  const toast = {
    success: (message, title = 'Success') => addToast({ title, message, type: 'success' }),
    error: (message, title = 'Error') => addToast({ title, message, type: 'error', duration: 4500 }),
    info: (message, title = 'Notice') => addToast({ title, message, type: 'info' }),
    achievement: (message, title = 'Achievement Unlocked!') =>
      addToast({ title, message, type: 'achievement', duration: 5200 }),
  }

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, toast }}>
      {children}
    </ToastContext.Provider>
  )
}
