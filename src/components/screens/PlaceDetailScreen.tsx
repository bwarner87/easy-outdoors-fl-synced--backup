import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft, 
  Star, 
  MapPin, 
  Clock, 
  CurrencyCircleDollar,
  TrafficSign,
  MapPinLine,
  Share,
  Camera,
  Globe
} from '@phosphor-icons/react'
import { type Place, type POI, getDesignationNames, getTaxonomyById } from '@/lib/data'
import { formatDistance } from '@/lib/utils'
import FavoriteButton from '@/components/FavoriteButton'
import SavedDiscoveredButton from '@/components/SavedDiscoveredButton'
import { useSavedDiscovered } from '@/hooks/useSavedDiscovered'
import { type Rating } from './RatingsScreen'

function POIRatingDisplay({ poi }: { poi: POI }) {
  const storageKey = `ratings_poi_${poi.id}`
  const [ratings] = useKV<Rating[]>(storageKey, [])
  
  const displayRating = ratings && ratings.length > 0
    ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
    : poi.rating?.toFixed(1) || null

  if (!displayRating) return <span className="text-muted-foreground">No ratings</span>

  return <span className="text-muted-foreground">{displayRating}</span>
}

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

interface PlaceDetailScreenProps {
  place: Place
  onBack: () => void
  onPOISelect?: (poi: POI) => void
  onGetDirections?: (place: Place) => Promise<void>
  onNavigateToMapWithPlace?: (place: Place) => void
  onShowRatings?: (place: Place) => void
  favoritesState: FavoritesState
}

export default function PlaceDetailScreen({ place, onBack, onPOISelect, onGetDirections, onNavigateToMapWithPlace, onShowRatings, favoritesState }: PlaceDetailScreenProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const { cyclePlaceState } = useSavedDiscovered(favoritesState)
  
  const storageKey = `ratings_place_${place.id}`
  const [ratings] = useKV<Rating[]>(storageKey, [])
  
  const displayRating = ratings && ratings.length > 0
    ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
    : place.rating?.toFixed(1) || null

  const handleViewOnMap = () => {
    if (onNavigateToMapWithPlace) {
      onNavigateToMapWithPlace(place)
    }
  }

  const handleGetDirections = async () => {
    if (onGetDirections) {
      await onGetDirections(place)
    } else {
      // Fallback to Google Maps if no handler provided
      const url = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lon}&destination_place_id=${place.name}`
      window.open(url, '_blank')
    }
  }

  const [shareCount, setShareCount] = useKV<number>('shareCount', 0)

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: place.name,
          text: place.description,
          url: window.location.href
        })
        setShareCount((current) => (current || 0) + 1)
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setShareCount((current) => (current || 0) + 1)
      }
    } catch (error) {
      console.error('Error sharing:', error)
    }
  }

  const handleVisitWebsite = () => {
    if (place.website) {
      window.open(place.website, '_blank', 'noopener,noreferrer')
    }
  }

  const formatRating = (rating?: number) => {
    if (!rating) return 'No rating'
    return rating.toFixed(1)
  }

  const isAccessibilityAmenity = (amenity: string) => {
    const lowerAmenity = amenity.toLowerCase()
    return lowerAmenity.includes('wheelchair') || 
           lowerAmenity.includes('accessible') || 
           lowerAmenity.includes('paved')
  }

  // Get all accessibility features including both amenities and boolean properties
  const getAccessibilityFeatures = () => {
    const features: string[] = []
    
    // Add wheelchair accessibility from boolean property
    if (place.wheelchairAccessible) {
      features.push('Wheelchair Accessible')
    }
    
    // Add accessibility features from amenities array
    place.amenities
      .filter(amenity => isAccessibilityAmenity(amenity))
      .forEach(amenity => {
        features.push(amenity)
      })
    
    return features
  }

  const getPOITypeDisplay = (poi: POI) => {
    if (poi.taxonomies && poi.taxonomies.length > 0) {
      const taxonomy = getTaxonomyById(poi.taxonomies[0])
      return taxonomy ? taxonomy.name : poi.taxonomies[0].replace('_', ' ')
    }
    return 'POI'
  }

  return (
    <div className="p-2 space-y-3 pb-16">
      {/* Header with back button */}
      <div className="bg-background/95 backdrop-blur-sm border border-border rounded-lg p-3">
        <div className="flex items-start gap-2">
          <Button variant="ghost" size="icon" onClick={onBack} className="h-8 w-8 mt-1">
            <ArrowLeft size={18} />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-base line-clamp-2 leading-tight mb-1">{place.name}</h1>
            <div className="flex items-center gap-2 flex-wrap">
              {place.designations && place.designations.length > 0 && 
                getDesignationNames(place.designations).map((designation, index) => (
                  <Badge key={index} variant="secondary" className="text-xs h-4">
                    {designation}
                  </Badge>
                ))
              }
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex gap-1">
              <SavedDiscoveredButton
                isSaved={favoritesState.isPlaceSaved(place.id)}
                isDiscovered={favoritesState.isPlaceDiscovered(place.id)}
                onToggle={() => cyclePlaceState(place.id)}
                className="h-8 w-8"
              />
              <FavoriteButton 
                type="place"
                id={place.id}
                size={16}
                className="h-8 w-8"
                favoritesState={favoritesState}
              />
              <Button variant="ghost" size="icon" onClick={handleShare} className="h-8 w-8">
                <Share size={16} />
              </Button>
            </div>
            {displayRating ? (
              <button 
                onClick={() => onShowRatings?.(place)}
                className="flex items-center gap-1 hover:opacity-70 transition-opacity cursor-pointer"
              >
                <Star size={12} className="text-yellow-500 fill-yellow-500" />
                <span className="text-xs text-muted-foreground">{displayRating}</span>
              </button>
            ) : (
              <button 
                onClick={() => onShowRatings?.(place)}
                className="text-xs text-muted-foreground hover:opacity-70 transition-opacity cursor-pointer"
              >
                No rating
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Hero Image Placeholder */}
      <Card className="overflow-hidden">
        <div className="h-40 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center relative">
          <Camera size={40} className="text-muted-foreground" />
          <div className="absolute top-3 right-3">
            <Badge className="bg-black/50 text-white border-none text-xs">
              {place.calculatedDistance ? formatDistance(place.calculatedDistance) : ''}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 gap-3">
            <Button onClick={handleGetDirections}>
              <TrafficSign size={16} className="mr-2" />
              Get Directions
            </Button>
            <Button variant="outline" onClick={handleViewOnMap}>
              <MapPinLine size={16} className="mr-2" />
              View on Map
            </Button>
          </div>
          {place.website && (
            <div className="flex justify-center mt-3">
              <Button variant="outline" onClick={handleVisitWebsite}>
                <Globe size={16} className="mr-2" />
                Visit Website
              </Button>
            </div>
          )}
        </CardContent>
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
            <CurrencyCircleDollar size={24} className="mx-auto mb-2 text-primary" />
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
        </CardContent>
      </Card>

      {/* Points of Interest */}
      {place.pois && place.pois.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Points of Interest ({place.pois.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 p-0">
            <div className="space-y-0">
              {place.pois.map((poi, index) => (
                <div key={poi.id} className="border-b border-border last:border-b-0">
                  <Button
                    variant="ghost"
                    className="w-full h-auto py-3 px-4 justify-start hover:bg-muted/30 rounded-none"
                    onClick={() => onPOISelect?.(poi)}
                  >
                    <div className="flex items-start gap-3 w-full">
                      {/* Icon */}
                      <div className="flex-shrink-0 mt-0.5">
                        <MapPin size={20} className="text-lime-500" />
                      </div>

                      {/* Content - 2 lines */}
                      <div className="flex-1 min-w-0 text-left space-y-1">
                        {/* First line: Name and Rating */}
                        <div className="flex items-center gap-2">
                          <div className="font-bold text-sm truncate flex-1">
                            {poi.name}
                          </div>
                          <div className="flex-shrink-0 flex items-center gap-1 text-xs">
                            <Star 
                              size={14} 
                              weight="fill" 
                              className="text-yellow-400"
                            />
                            <POIRatingDisplay poi={poi} />
                          </div>
                        </div>

                        {/* Second line: POI Type */}
                        <div className="text-xs text-muted-foreground">
                          <span className="truncate">
                            {getPOITypeDisplay(poi)}
                          </span>
                        </div>
                      </div>

                      {/* Favorite Button */}
                      <div className="flex-shrink-0 mt-0.5">
                        <FavoriteButton 
                          type="poi"
                          id={poi.id}
                          size={16}
                          className="h-8 w-8"
                          favoritesState={favoritesState}
                          onClick={(e) => {
                            e.stopPropagation()
                          }}
                        />
                      </div>
                    </div>
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Amenities */}
      {place.amenities.some(amenity => !isAccessibilityAmenity(amenity)) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Amenities</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 gap-2">
              {place.amenities
                .filter(amenity => !isAccessibilityAmenity(amenity))
                .map((amenity) => (
                  <div key={amenity} className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="capitalize">{amenity}</span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Accessibility Features */}
      {(place.wheelchairAccessible || place.amenities.some(amenity => isAccessibilityAmenity(amenity))) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Accessibility Features</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 gap-2">
              {getAccessibilityFeatures().map((feature, index) => (
                <div key={`${feature}-${index}`} className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#0D3F5F' }}></div>
                  <span className="capitalize">{feature}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Regulations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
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
    </div>
  )
}