import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft, 
  Star, 
  MapPin, 
  Clock, 
  DollarSign,
  Navigation as DirectionsIcon,
  Heart,
  Share,
  Camera,
  AlertTriangle,
  TreeEvergreen
} from '@phosphor-icons/react'
import { type Place, type POI } from '@/lib/data'
import { useKV } from '@github/spark/hooks'
import { formatDistance } from '@/lib/utils'
import POICard from '@/components/POICard'

interface PlaceDetailScreenProps {
  place: Place
  onBack: () => void
  onPOISelect?: (poi: POI) => void
}

export default function PlaceDetailScreen({ place, onBack, onPOISelect }: PlaceDetailScreenProps) {
  const [favorites, setFavorites] = useKV('favoritePlaces', [])
  const [isExpanded, setIsExpanded] = useState(false)
  
  const isFavorite = favorites.includes(place.id)
  
  const toggleFavorite = () => {
    if (isFavorite) {
      setFavorites((current: string[]) => current.filter(id => id !== place.id))
    } else {
      setFavorites((current: string[]) => [...current, place.id])
    }
  }

  const handleGetDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lon}&destination_place_id=${place.name}`
    window.open(url, '_blank')
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: place.name,
        text: place.description,
        url: window.location.href
      })
    } else {
      // Fallback for browsers without Web Share API
      navigator.clipboard.writeText(window.location.href)
    }
  }

  return (
    <div className="p-4 space-y-6 pb-20">
      {/* Header with back button */}
      <div className="bg-background/95 backdrop-blur-sm border border-border rounded-lg p-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft size={20} />
          </Button>
          <div className="flex-1">
            <h1 className="font-bold text-lg truncate">{place.name}</h1>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">{place.type}</Badge>
              <div className="flex items-center gap-1">
                <Star size={14} className="text-yellow-500 fill-yellow-500" />
                <span className="text-sm text-muted-foreground">{place.rating}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" onClick={toggleFavorite}>
              <Heart 
                size={20} 
                className={isFavorite ? "text-red-500 fill-red-500" : "text-muted-foreground"} 
              />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleShare}>
              <Share size={20} />
            </Button>
          </div>
        </div>
      </div>

      {/* Hero Image Placeholder */}
      <Card className="overflow-hidden">
        <div className="h-48 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center relative">
          <Camera size={48} className="text-muted-foreground" />
          <div className="absolute top-4 right-4">
            <Badge className="bg-black/50 text-white border-none">
              {place.calculatedDistance ? formatDistance(place.calculatedDistance) : ''}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Description */}
      <Card>
        <CardContent className="p-4">
          <p className={`text-muted-foreground ${!isExpanded ? 'line-clamp-3' : ''}`}>
            {place.description}
          </p>
          {place.description.length > 150 && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="mt-2 p-0 h-auto text-primary"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? 'Show less' : 'Read more'}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Quick Info */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <Clock size={24} className="mx-auto mb-2 text-primary" />
            <p className="text-sm font-medium">Hours</p>
            <p className="text-xs text-muted-foreground">{place.hours}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <DollarSign size={24} className="mx-auto mb-2 text-primary" />
            <p className="text-sm font-medium">Entry Fee</p>
            <p className="text-xs text-muted-foreground">{place.fees}</p>
          </CardContent>
        </Card>
      </div>

      {/* Activities */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Activities</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-wrap gap-2">
            {place.activities.map((activity) => (
              <Badge key={activity} variant="outline">
                {activity}
              </Badge>
            ))}
          </div>
          <div className="mt-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Difficulty:</span>
              <Badge 
                variant={
                  place.difficulty === 'easy' ? 'secondary' : 
                  place.difficulty === 'moderate' ? 'default' : 
                  'destructive'
                }
                className="capitalize"
              >
                {place.difficulty}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Points of Interest */}
      {place.pois && place.pois.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TreeEvergreen size={18} className="text-primary" />
              Points of Interest ({place.pois.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {place.pois.map((poi) => (
              <POICard 
                key={poi.id} 
                poi={poi} 
                onSelect={onPOISelect}
                className="border-none shadow-none bg-muted/50"
              />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Amenities */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Amenities</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 gap-2">
            {place.amenities.map((amenity) => (
              <div key={amenity} className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="capitalize">{amenity}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Regulations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-500" />
            Rules & Regulations
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            {place.regulations.map((regulation, index) => (
              <div key={index} className="flex items-start gap-2 text-sm">
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-2 flex-shrink-0"></div>
                <span>{regulation}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <Button 
            className="w-full"
            onClick={handleGetDirections}
          >
            <DirectionsIcon size={18} className="mr-2" />
            Get Directions
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline">
              <MapPin size={16} className="mr-2" />
              View on Map
            </Button>
            <Button variant="outline">
              <Camera size={16} className="mr-2" />
              Add Photo
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}