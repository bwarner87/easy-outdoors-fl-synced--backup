import { useCallback } from 'react'

interface SavedDiscoveredState {
  savedPlaces: string[]
  savedPOIs: string[]
  discoveredPlaces: string[]
  discoveredPOIs: string[]
  isPlaceSaved: (placeId: string) => boolean
  isPOISaved: (poiId: string) => boolean
  isPlaceDiscovered: (placeId: string) => boolean
  isPOIDiscovered: (poiId: string) => boolean
  togglePlaceSaved: (placeId: string) => void
  togglePOISaved: (poiId: string) => void
  togglePlaceDiscovered: (placeId: string) => void
  togglePOIDiscovered: (poiId: string) => void
}

/**
 * Hook to handle cycling through saved/discovered states
 * Cycle: Neither -> Saved -> Discovered -> Both -> Neither
 */
export function useSavedDiscovered(state: SavedDiscoveredState) {
  const cyclePlaceState = useCallback((placeId: string) => {
    const isSaved = state.isPlaceSaved(placeId)
    const isDiscovered = state.isPlaceDiscovered(placeId)

    if (!isSaved && !isDiscovered) {
      // Neither -> Saved
      state.togglePlaceSaved(placeId)
    } else if (isSaved && !isDiscovered) {
      // Saved -> Discovered (remove saved, add discovered)
      state.togglePlaceSaved(placeId)
      state.togglePlaceDiscovered(placeId)
    } else if (!isSaved && isDiscovered) {
      // Discovered -> Both (add saved)
      state.togglePlaceSaved(placeId)
    } else {
      // Both -> Neither (remove both)
      state.togglePlaceSaved(placeId)
      state.togglePlaceDiscovered(placeId)
    }
  }, [state])

  const cyclePOIState = useCallback((poiId: string) => {
    const isSaved = state.isPOISaved(poiId)
    const isDiscovered = state.isPOIDiscovered(poiId)

    if (!isSaved && !isDiscovered) {
      // Neither -> Saved
      state.togglePOISaved(poiId)
    } else if (isSaved && !isDiscovered) {
      // Saved -> Discovered (remove saved, add discovered)
      state.togglePOISaved(poiId)
      state.togglePOIDiscovered(poiId)
    } else if (!isSaved && isDiscovered) {
      // Discovered -> Both (add saved)
      state.togglePOISaved(poiId)
    } else {
      // Both -> Neither (remove both)
      state.togglePOISaved(poiId)
      state.togglePOIDiscovered(poiId)
    }
  }, [state])

  return {
    cyclePlaceState,
    cyclePOIState
  }
}