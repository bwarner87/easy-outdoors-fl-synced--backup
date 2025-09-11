import React, { createContext, useContext, useState } from 'react'

interface AppState {
  favorites: {
    places: string[]
    pois: string[]
  }
  userPreferences: any
  recentSearches: string[]
  customGearLists: any[]
  hasShownPermissionPrompt: boolean
  lastKnownLocation: any
}

interface AppStateContextType {
  state: AppState
  updateFavorites: (type: 'places' | 'pois', id: string, add: boolean) => void
  updateUserPreferences: (prefs: any) => void
  addRecentSearch: (search: string) => void
  updateGearLists: (lists: any[]) => void
  setPermissionPromptShown: (shown: boolean) => void
  updateLastKnownLocation: (location: any) => void
}

const AppStateContext = createContext<AppStateContextType | null>(null)

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  // Use local state instead of KV to avoid rate limiting
  const [state, setState] = useState<AppState>({
    favorites: {
      places: [],
      pois: []
    },
    userPreferences: {
      theme: 'light',
      notifications: true,
      activities: ['hiking', 'photography', 'birding'],
      distance: 25,
      accessibility: false,
      pets: 1
    },
    recentSearches: [
      'Springs near Gainesville',
      'Easy hiking trails', 
      'Dog-friendly parks'
    ],
    customGearLists: [],
    hasShownPermissionPrompt: false,
    lastKnownLocation: null
  })

  const updateFavorites = (type: 'places' | 'pois', id: string, add: boolean) => {
    setState(current => {
      const newFavorites = { ...current.favorites }
      if (add) {
        if (!newFavorites[type].includes(id)) {
          newFavorites[type] = [...newFavorites[type], id]
        }
      } else {
        newFavorites[type] = newFavorites[type].filter(favId => favId !== id)
      }
      return { ...current, favorites: newFavorites }
    })
  }

  const updateUserPreferences = (prefs: any) => {
    setState(current => ({ ...current, userPreferences: prefs }))
  }

  const addRecentSearch = (search: string) => {
    if (search.trim()) {
      setState(current => {
        const filtered = current.recentSearches.filter(s => s !== search.trim())
        return {
          ...current,
          recentSearches: [search.trim(), ...filtered].slice(0, 10)
        }
      })
    }
  }

  const updateGearLists = (lists: any[]) => {
    setState(current => ({ ...current, customGearLists: lists }))
  }

  const setPermissionPromptShown = (shown: boolean) => {
    setState(current => ({ ...current, hasShownPermissionPrompt: shown }))
  }

  const updateLastKnownLocation = (location: any) => {
    setState(current => ({ ...current, lastKnownLocation: location }))
  }

  return (
    <AppStateContext.Provider value={{
      state,
      updateFavorites,
      updateUserPreferences,
      addRecentSearch,
      updateGearLists,
      setPermissionPromptShown,
      updateLastKnownLocation
    }}>
      {children}
    </AppStateContext.Provider>
  )
}

export function useAppState() {
  const context = useContext(AppStateContext)
  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider')
  }
  return context
}