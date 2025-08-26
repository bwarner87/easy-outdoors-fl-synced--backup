import { useKV } from '@github/spark/hooks'

export function useFavorites() {
  const [favoritePlaces, setFavoritePlaces] = useKV<string[]>('favoritePlaces', [])
  const [favoritePOIs, setFavoritePOIs] = useKV<string[]>('favoritePOIs', [])

  const isPlaceFavorite = (placeId: string): boolean => {
    return favoritePlaces.includes(placeId)
  }

  const isPOIFavorite = (poiId: string): boolean => {
    return favoritePOIs.includes(poiId)
  }

  const togglePlaceFavorite = (placeId: string) => {
    setFavoritePlaces(current => {
      if (current.includes(placeId)) {
        return current.filter(id => id !== placeId)
      } else {
        return [...current, placeId]
      }
    })
  }

  const togglePOIFavorite = (poiId: string) => {
    setFavoritePOIs(current => {
      if (current.includes(poiId)) {
        return current.filter(id => id !== poiId)
      } else {
        return [...current, poiId]
      }
    })
  }

  return {
    favoritePlaces,
    favoritePOIs,
    isPlaceFavorite,
    isPOIFavorite,
    togglePlaceFavorite,
    togglePOIFavorite
  }
}