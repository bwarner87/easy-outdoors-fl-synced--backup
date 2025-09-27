import { Star, MapPin, MapPinArea } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { type Place, type POI, getTaxonomyById } from '@/lib/data'
import SavedDiscoveredButton from '@/components/SavedDiscoveredButton'
import { useSavedDiscovered } from '@/hooks/useSavedDiscovered'

interface FavoritesState {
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

interface ResultRowProps {
  item: Place | POI
  type: 'place' | 'poi'
  onSelect: () => void
  favoritesState: FavoritesState
}

export default function ResultRow({ item, type, onSelect, favoritesState }: ResultRowProps) {
  const { cyclePlaceState, cyclePOIState } = useSavedDiscovered(favoritesState)
  
  const truncateText = (text: string, maxLength: number = 20) => {
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text
  }

  const formatRating = (rating?: number) => {
    if (!rating) return 'No rating'
    return rating.toFixed(1)
  }

  const getPOITypeDisplay = (poi: POI) => {
    if (poi.taxonomies && poi.taxonomies.length > 0) {
      const taxonomy = getTaxonomyById(poi.taxonomies[0])
      return taxonomy ? taxonomy.name : poi.taxonomies[0].replace('_', ' ')
    }
    return 'POI'
  }

  const getDesignationsDisplay = (place: Place) => {
    if (!place.designations || place.designations.length === 0) {
      return 'No designation'
    }
    return place.designations.join(', ').replace(/_/g, ' ')
  }

  return (
    <div className="border-b border-border last:border-b-0">
      <Button
        variant="ghost"
        className="w-full h-auto py-3 px-4 justify-start hover:bg-muted/30 rounded-none"
        onClick={onSelect}
      >
        <div className="flex items-start gap-3 w-full">
          {/* Icon */}
          <div className="flex-shrink-0 mt-0.5">
            {type === 'place' ? (
              <MapPinArea size={20} className="text-green-600" />
            ) : (
              <MapPin size={20} className="text-lime-500" />
            )}
          </div>

          {/* Content - 2 lines */}
          <div className="flex-1 min-w-0 text-left space-y-1">
            {/* First line: Name and Rating */}
            <div className="flex items-center gap-2">
              <div className="font-bold text-sm truncate flex-1">
                {item.name}
              </div>
              <div className="flex-shrink-0 flex items-center gap-1">
                {/* Saved/Discovered Button */}
                <SavedDiscoveredButton
                  isSaved={type === 'place' ? favoritesState.isPlaceSaved(item.id) : favoritesState.isPOISaved(item.id)}
                  isDiscovered={type === 'place' ? favoritesState.isPlaceDiscovered(item.id) : favoritesState.isPOIDiscovered(item.id)}
                  onToggle={() => type === 'place' ? cyclePlaceState(item.id) : cyclePOIState(item.id)}
                />
                {/* Rating */}
                <div className="flex items-center gap-1 text-xs">
                  <Star 
                    size={14} 
                    weight="fill" 
                    className="text-yellow-400"
                  />
                  <span className="text-muted-foreground">
                    {formatRating(item.rating)}
                  </span>
                </div>
              </div>
            </div>

            {/* Second line: Type/Designations and additional info */}
            <div className="text-xs text-muted-foreground">
              {type === 'place' ? (
                <div className="flex items-center justify-between">
                  <span className="truncate flex-1">
                    {getDesignationsDisplay(item as Place)}
                  </span>
                  <span className="ml-2 flex-shrink-0">
                    {(item as Place).pois?.length || 0} POIs, {(item as Place).activities.length} Activities
                  </span>
                </div>
              ) : (
                <span className="truncate">
                  {getPOITypeDisplay(item as POI)}
                </span>
              )}
            </div>
          </div>
        </div>
      </Button>
    </div>
  )
}