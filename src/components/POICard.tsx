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
      className={`cursor-pointer hover:shadow-lg transition-shadow ${className}`}
      onClick={handleClick}
    >
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1">
            <h3 className="font-semibold text-base line-clamp-2 mb-1">{poi.name}</h3>
            <div className="flex items-center gap-1 mb-2">
              {poi.rating ? (
                <>
                  <Star size={14} weight="fill" className="text-yellow-500" />
                  <span className="text-sm font-medium">{poi.rating}</span>
                </>
              ) : (
                <span className="text-sm text-muted-foreground">No rating</span>
              )}
              {poi.calculatedDistance && (
                <>
                  <span className="text-muted-foreground mx-1">•</span>
                  <MapPin size={14} className="text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {poi.calculatedDistance.toFixed(1)} mi
                  </span>
                </>
              )}
            </div>
          </div>
          <FavoriteButton 
            type="poi"
            id={poi.id}
            size={16}
            className="h-8 w-8 p-0"
            favoritesState={favoritesState}
          />
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {poi.description}
        </p>

        <div className="flex flex-wrap gap-1">
          {poi.taxonomies.map(taxonomyId => {
            const taxonomy = getTaxonomyById(taxonomyId)
            return taxonomy ? (
              <Badge 
                key={taxonomyId} 
                variant="secondary" 
                className="text-xs"
              >
                {taxonomy.name}
              </Badge>
            ) : null
          })}
        </div>
      </CardContent>
    </Card>
  )
}