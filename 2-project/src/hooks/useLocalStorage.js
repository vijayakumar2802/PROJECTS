import { useEffect, useState } from 'react'
import { safeGetJSON, safeSetJSON } from '../utils/storage'

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = safeGetJSON(key, null)
    return stored !== null ? stored : initialValue
  })

  useEffect(() => {
    safeSetJSON(key, value)
  }, [key, value])

  return [value, setValue]
}
