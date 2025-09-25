import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Star, MapPin } from '@phosphor-icons/react'
import { type POI, getTaxonomyById } from '@/lib/data'
import FavoriteButton from '@/components/FavoriteButton'

interface FavoritesState {
  isPlaceFavorite: (placeId: string) => boolean
  isPOIFavorite: (poiId: string) => boolean
  togglePlaceFavorite: (placeId: string) => void
  togglePOIFavorite: (poiId: string) => void
}

interface POICardProps {
  poi: POI
  onSelect?: (poi: POI) => void
  className?: string
  favoritesState: FavoritesState
}

export default function POICard({ poi, onSelect, className = '', favoritesState }: POICardProps) {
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