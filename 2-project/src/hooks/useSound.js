import { useGameData } from './useGameData'

export function useSound() {
  const { playSound, settings } = useGameData()
  return { playSound, soundEnabled: settings.soundEnabled }
}
