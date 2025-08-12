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

interface PlaceCardProps {
  place: {
    id: string
    name: string
    type: string
    description: string
    difficulty: string
    distance?: number
    rating: number
    activities: string[]
    image?: string
    reason?: string
    isFavorite?: boolean
  }
  showReason?: boolean
  showDistance?: boolean
  onClick?: () => void
}

export default function PlaceCard({ 
  place, 
  showReason = false, 
  showDistance = false,
  onClick 
}: PlaceCardProps) {
  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow h-full" onClick={onClick}>
      <CardContent className="p-4 h-full flex flex-col">
        <div className="flex gap-3 flex-1">
          {/* Place Image */}
          <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
            {place.image ? (
              <img 
                src={place.image} 
                alt={place.name}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <MapPin size={24} className="text-muted-foreground" />
            )}
          </div>

          {/* Place Info */}
          <div className="flex-1 min-w-0 flex flex-col">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h4 className="font-semibold text-sm leading-tight truncate">{place.name}</h4>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0 flex-shrink-0">
                <Heart size={14} className={place.isFavorite ? "fill-current text-red-500" : ""} />
              </Button>
            </div>

            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
              {place.description}
            </p>

            {/* Metadata */}
            <div className="flex items-center gap-3 mb-2">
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

              <Badge variant="outline" className="text-xs py-0 px-1">
                {place.difficulty}
              </Badge>
            </div>

            {/* Activities */}
            <div className="flex gap-1 mb-2">
              {place.activities.slice(0, 2).map((activity) => (
                <Badge key={activity} variant="secondary" className="text-xs py-0 px-2">
                  {activity}
                </Badge>
              ))}
              {place.activities.length > 2 && (
                <Badge variant="secondary" className="text-xs py-0 px-2">
                  +{place.activities.length - 2}
                </Badge>
              )}
            </div>

            {/* Recommendation Reason - always reserve space */}
            <div className="mt-auto">
              {showReason && place.reason ? (
                <div className="flex items-start gap-1 p-2 bg-accent/10 rounded-md">
                  <Info size={12} className="text-accent mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-accent-foreground">{place.reason}</p>
                </div>
              ) : showReason ? (
                <div className="h-8"></div>
              ) : null}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}