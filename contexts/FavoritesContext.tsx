'use client'

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
  useEffect,
} from 'react'
import { addToFavorites, removeFromFavorites, getFavoriteIds } from '../lib/api/favorites'
import { useAuth } from './authContext'

interface FavoritesContextProps {
  favoriteIds: Set<number>
  isFavorite: (hotelHid: number) => boolean
  toggleFavorite: (hotelHid: number) => Promise<void>
  refreshFavorites: () => Promise<void>
  isLoading: boolean
}

const FavoritesContext = createContext<FavoritesContextProps | undefined>(undefined)

export const FavoritesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth()
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set())
  const [isLoading, setIsLoading] = useState(false)

  const refreshFavorites = useCallback(async () => {
    try {
      setIsLoading(true)
      const ids = await getFavoriteIds()
      setFavoriteIds(new Set(ids))
    } catch (error) {
      console.error('Failed to fetch favorites:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Load favorites when authenticated (avoids 401s and extra work on home)
  useEffect(() => {
    if (authLoading || !user) return
    refreshFavorites()
  }, [authLoading, user, refreshFavorites])

  const isFavorite = useCallback(
    (hotelHid: number): boolean => {
      return favoriteIds.has(hotelHid)
    },
    [favoriteIds]
  )

  const toggleFavorite = useCallback(
    async (hotelHid: number) => {
      const wasFavorite = favoriteIds.has(hotelHid)

      try {
        if (wasFavorite) {
          // Optimistic update
          setFavoriteIds(prev => {
            const newSet = new Set(prev)
            newSet.delete(hotelHid)
            return newSet
          })

          await removeFromFavorites(hotelHid)
        } else {
          // Optimistic update
          setFavoriteIds(prev => {
            const newSet = new Set(prev)
            newSet.add(hotelHid)
            return newSet
          })

          await addToFavorites(hotelHid)
        }
      } catch (error) {
        console.error('Failed to toggle favorite:', error)
        // Revert optimistic update on error
        if (wasFavorite) {
          setFavoriteIds(prev => {
            const newSet = new Set(prev)
            newSet.add(hotelHid)
            return newSet
          })
        } else {
          setFavoriteIds(prev => {
            const newSet = new Set(prev)
            newSet.delete(hotelHid)
            return newSet
          })
        }
      }
    },
    [favoriteIds]
  )

  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds,
        isFavorite,
        toggleFavorite,
        refreshFavorites,
        isLoading,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  )
}

export const useFavorites = (): FavoritesContextProps => {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider')
  return ctx
}
