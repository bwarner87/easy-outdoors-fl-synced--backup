import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Star, MapPin } from '@phosphor-icons/react'
import { type POI, getTaxonomyById } from '@/lib/data'
import FavoriteButton from '@/components/FavoriteButton'
import SavedDiscoveredButton from '@/components/SavedDiscoveredButton'
import { useSavedDiscovered } from '@/hooks/useSavedDiscovered'
import cardImagePlaceholder from '@/assets/images/card_image_placeholder.jpg'

interface FavoritesState {
  isPlaceFavorite: (placeId: string) => boolean
  isPOIFavorite: (poiId: string) => boolean
  togglePlaceFavorite: (placeId: string) => void
  togglePOIFavorite: (poiId: string) => void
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

interface POICardProps {
  poi: POI
  onSelect?: (poi: POI) => void
  className?: string
  favoritesState: FavoritesState
}

export default function POICard({ poi, onSelect, className = '', favoritesState }: POICardProps) {
  const { cyclePOIState } = useSavedDiscovered(favoritesState)
  
  const handleClick = () => {
    if (onSelect) {
      onSelect(poi)
    }
  }

  return (
    <Card 
      className="cursor-pointer hover:shadow-md transition-shadow h-40 w-56 flex-shrink-0 overflow-hidden select-none p-0"
      onClick={handleClick}
    >
      <CardContent className="p-0 h-full flex flex-col relative">
        {/* Image */}
        <div className="absolute top-0 left-0 right-0 bg-muted overflow-hidden" style={{ height: '50%' }}>
          <img src={cardImagePlaceholder} alt={poi.name} className="w-full h-full object-cover block" draggable={false} />
          {/* overlay controls (favorite, saved/discovered, map) - keep data-prevent-card-click */}
          <div className="absolute top-2 right-2 flex gap-1" data-prevent-card-click="true">
            <FavoriteButton
              isFavorite={favoritesState.isPOIFavorite(poi.id)}
              onToggle={() => favoritesState.togglePOIFavorite(poi.id)}
              className="bg-background/80 backdrop-blur-sm"
            />
            <SavedDiscoveredButton
              isSaved={favoritesState.isPOISaved(poi.id)}
              isDiscovered={favoritesState.isPOIDiscovered(poi.id)}
              onToggle={() => cyclePOIState(poi.id)}
              className="bg-background/80 backdrop-blur-sm"
            />
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 bg-background/80 backdrop-blur-sm hover:bg-background"
              onClick={(e) => {
                e.stopPropagation()
                // Navigate to map view logic here
              }}
            >
              <MapPin size={14} />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="absolute left-0 right-0 top-1/2 bottom-0 px-3 pb-2 pt-1 flex flex-col justify-between overflow-hidden">
          <h4 className="font-semibold text-sm leading-tight mb-1 line-clamp-2" style={{ minHeight: '2rem' }}>{poi.name}</h4>

          <div className="bg-background rounded p-1">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              {/* details and rating */}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}