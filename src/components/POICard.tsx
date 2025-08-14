import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Star, MapPin, Heart } from '@phosphor-icons/react'
import { type POI, getTaxonomyById } from '@/lib/data'
import { useKV } from '@github/spark/hooks'

interface POICardProps {
  poi: POI
  onSelect?: (poi: POI) => void
  className?: string
}

export default function POICard({ poi, onSelect, className = '' }: POICardProps) {
  const [favorites, setFavorites] = useKV<string[]>('favoritePOIs', [])
  
  const isFavorite = favorites.includes(poi.id)
  
  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isFavorite) {
      setFavorites(current => current.filter(id => id !== poi.id))
    } else {
      setFavorites(current => [...current, poi.id])
    }
  }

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
              <Star size={14} weight="fill" className="text-yellow-500" />
              <span className="text-sm font-medium">{poi.rating}</span>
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
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleFavorite}
            className="h-8 w-8 p-0 hover:bg-red-50"
          >
            <Heart 
              size={16} 
              weight={isFavorite ? "fill" : "regular"}
              className={isFavorite ? "text-red-500" : "text-muted-foreground"}
            />
          </Button>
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