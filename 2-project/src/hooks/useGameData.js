import { useContext } from 'react'
import { GameDataContext } from '../context/GameDataContext'

export function useGameData() {
  const ctx = useContext(GameDataContext)
  if (!ctx) {
    throw new Error('useGameData must be used inside GameDataProvider')
  }
  return ctx
}
