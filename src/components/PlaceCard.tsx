import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  MapPin, 
  Star, 
  Navigation, 
  Clock,
  Heart,
  Info
} from '@phosphor-icons/react'
import { type Place } from '@/lib/data'
import { useKV } from '@github/spark/hooks'

interface PlaceCardProps {
  place: Place
  showReason?: boolean
  showDistance?: boolean
  onClick?: () => void
  onSelect?: (place: Place) => void
}

export default function PlaceCard({ 
  place, 
  showReason = false, 
  showDistance = false,
  onClick,
  onSelect
}: PlaceCardProps) {
  const [favorites, setFavorites] = useKV('favoritePlaces', [])
  
  const isFavorite = favorites.includes(place.id)
  
  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isFavorite) {
      setFavorites((current: string[]) => current.filter(id => id !== place.id))
    } else {
      setFavorites((current: string[]) => [...current, place.id])
    }
  }
  
  const handleClick = () => {
    if (onClick) {
      onClick()
    } else if (onSelect) {
      onSelect(place)
    }
  }

  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow h-full" onClick={handleClick}>
      <CardContent className="p-3 h-full flex flex-col">
        <div className="flex gap-2 flex-1">
          {/* Place Image */}
          <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
            {place.image ? (
              <img 
                src={place.image} 
                alt={place.name}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <MapPin size={20} className="text-muted-foreground" />
            )}
          </div>

          {/* Place Info */}
          <div className="flex-1 min-w-0 flex flex-col">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h4 className="font-semibold text-sm leading-tight truncate">{place.name}</h4>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-5 w-5 p-0 flex-shrink-0"
                onClick={toggleFavorite}
              >
                <Heart size={12} className={isFavorite ? "fill-current text-red-500" : ""} />
              </Button>
            </div>

            <p className="text-xs text-muted-foreground mb-1 line-clamp-2">
              {place.description}
            </p>

            {/* Metadata */}
            <div className="flex items-center gap-2 mb-1">
              <div className="flex items-center gap-1">
                <Star size={12} className="fill-current text-yellow-500" />
                <span className="text-xs">{place.rating}</span>
              </div>
              
              {showDistance && place.distance && (
                <div className="flex items-center gap-1">
                  <Navigation size={12} />
                  <span className="text-xs">{place.distance} mi</span>
                </div>
              )}
            </div>

            {/* Activities */}
            <div className="flex gap-1 mb-1">
              {place.activities.slice(0, 2).map((activity) => (
                <Badge key={activity} variant="secondary" className="text-xs py-0 px-1 h-4">
                  {activity}
                </Badge>
              ))}
              {place.activities.length > 2 && (
                <Badge variant="secondary" className="text-xs py-0 px-1 h-4">
                  +{place.activities.length - 2}
                </Badge>
              )}
            </div>

            {/* Recommendation Reason - always reserve space for consistency */}
            <div className="mt-auto">
              {showReason && place.reason ? (
                <div className="flex items-start gap-1 p-1.5 bg-accent/10 rounded-md">
                  <Info size={11} className="text-accent mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-accent-foreground leading-tight">{place.reason}</p>
                </div>
              ) : (
                <div className="h-6"></div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}