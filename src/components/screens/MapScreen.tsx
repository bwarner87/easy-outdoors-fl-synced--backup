import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  MapPin, 
  Navigation, 
  Crosshair,
  Info,
  Star,
  Navigation as DirectionsIcon,
  X
} from '@phosphor-icons/react'
import { samplePlaces, type Place } from '@/lib/data'
import { useGeolocation } from '@/hooks/useGeolocation'
import { calculateDistance, formatDistance } from '@/lib/utils'

export default function MapScreen() {
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [mapView, setMapView] = useState<'map' | 'list'>('map')
  const { location: userLocation, error: locationError, refreshLocation } = useGeolocation()

  // Calculate distances from user location
  const placesWithDistance = userLocation ? samplePlaces.map(place => ({
    ...place,
    calculatedDistance: calculateDistance(userLocation[0], userLocation[1], place.lat, place.lon)
  })) : samplePlaces

  const handleGetDirections = (place: Place) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lon}`
    window.open(url, '_blank')
  }

  const handleCenterOnLocation = () => {
    if (userLocation) {
      // For now, just refresh the location
      refreshLocation()
    } else {
      refreshLocation()
    }
  }

  const nearestPlace = userLocation && placesWithDistance.length > 0 
    ? placesWithDistance.reduce((nearest, place) => 
        (place.calculatedDistance || 0) < (nearest.calculatedDistance || Infinity) ? place : nearest
      ) 
    : null

  // Sort places by distance if user location is available
  const sortedPlaces = [...placesWithDistance].sort((a, b) => {
    if (a.calculatedDistance && b.calculatedDistance) {
      return a.calculatedDistance - b.calculatedDistance
    }
    return 0
  })

  return (
    <div className="relative w-full" style={{ height: 'calc(100vh - 140px)' }}>
      {/* Map Placeholder with Interactive Elements */}
      <div className="h-full w-full bg-gradient-to-br from-green-50 to-blue-50 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        {/* Simulated Map View */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-full max-w-4xl h-full">
            {/* Place Pins */}
            {sortedPlaces.slice(0, 8).map((place, index) => (
              <Button
                key={place.id}
                variant="secondary"
                size="sm"
                className="absolute transform -translate-x-1/2 -translate-y-1/2 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 z-10"
                style={{
                  left: `${20 + (index % 4) * 20}%`,
                  top: `${25 + Math.floor(index / 4) * 30}%`,
                }}
                onClick={() => setSelectedPlace(place)}
              >
                <MapPin size={16} className="mr-1 text-primary" />
                <span className="text-xs font-medium">{place.name.slice(0, 12)}...</span>
              </Button>
            ))}

            {/* User Location */}
            {userLocation && (
              <div 
                className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
                style={{ left: '50%', top: '50%' }}
              >
                <div className="w-6 h-6 bg-primary rounded-full border-4 border-white shadow-lg animate-pulse" />
                <div className="absolute inset-0 w-6 h-6 bg-primary/30 rounded-full animate-ping" />
              </div>
            )}
          </div>
        </div>

        {/* Florida State Outline (simplified) */}
        <div className="absolute bottom-8 right-8 w-24 h-16 opacity-20">
          <svg viewBox="0 0 100 70" className="w-full h-full fill-primary">
            <path d="M20,10 Q30,5 50,10 Q70,8 85,15 Q90,25 85,35 Q80,45 75,55 Q70,65 60,60 Q50,65 40,60 Q30,65 25,55 Q20,45 15,35 Q10,25 15,15 Q15,10 20,10 Z" />
          </svg>
        </div>
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 space-y-2 z-30">
        <Button 
          size="icon" 
          variant="secondary" 
          className="shadow-lg"
          onClick={handleCenterOnLocation}
          title="Center on my location"
        >
          <Crosshair size={20} />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          className="shadow-lg"
          onClick={() => setMapView(mapView === 'map' ? 'list' : 'map')}
          title="Toggle view"
        >
          <Navigation size={20} />
        </Button>
      </div>

      {/* Quick Info */}
      <div className="absolute top-4 left-4 z-30">
        <Card className="shadow-lg">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 text-sm">
              <Info size={16} className="text-primary" />
              <span>Tap pins for details</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stats Bar */}
      <div className="absolute bottom-4 left-4 z-30">
        <Card className="shadow-lg">
          <CardContent className="p-3">
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <MapPin size={16} className="text-primary" />
                <span className="font-medium">{samplePlaces.length}</span>
                <span className="text-muted-foreground">Places</span>
              </div>
              {nearestPlace && (
                <div className="flex items-center gap-1">
                  <Navigation size={16} className="text-accent" />
                  <span className="font-medium">
                    {formatDistance(nearestPlace.calculatedDistance || 0)}
                  </span>
                  <span className="text-muted-foreground">Nearest</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* List View Overlay */}
      {mapView === 'list' && (
        <div className="absolute inset-0 bg-background/95 z-25 overflow-y-auto">
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Nearby Places</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMapView('map')}
              >
                <X size={16} />
              </Button>
            </div>
            
            {sortedPlaces.map((place) => (
              <Card key={place.id} className="cursor-pointer hover:bg-muted/50 transition-colors">
                <CardContent 
                  className="p-4"
                  onClick={() => setSelectedPlace(place)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{place.name}</h3>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary" className="text-xs">{place.type}</Badge>
                        <div className="flex items-center gap-1">
                          <Star size={14} className="text-yellow-500 fill-yellow-500" />
                          <span className="text-sm">{place.rating}</span>
                        </div>
                        {place.calculatedDistance && (
                          <span className="text-xs text-muted-foreground">
                            {formatDistance(place.calculatedDistance)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {place.description}
                      </p>
                    </div>
                    <MapPin size={16} className="text-primary ml-2 flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Selected Place Detail Modal */}
      {selectedPlace && (
        <div className="absolute inset-0 bg-black/50 flex items-end z-40">
          <Card className="w-full rounded-t-lg rounded-b-none max-h-[70vh] overflow-y-auto">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">{selectedPlace.name}</h2>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">{selectedPlace.type}</Badge>
                    <div className="flex items-center gap-1">
                      <Star size={16} className="text-yellow-500 fill-yellow-500" />
                      <span className="font-medium">{selectedPlace.rating}</span>
                    </div>
                    {selectedPlace.calculatedDistance && (
                      <span className="text-sm text-muted-foreground">
                        {formatDistance(selectedPlace.calculatedDistance)} away
                      </span>
                    )}
                  </div>
                </div>
                <Button 
                  size="icon" 
                  variant="ghost"
                  onClick={() => setSelectedPlace(null)}
                >
                  <X size={20} />
                </Button>
              </div>

              <p className="text-muted-foreground mb-4">
                {selectedPlace.description}
              </p>

              <div className="space-y-4 mb-6">
                <div>
                  <h4 className="font-semibold mb-2">Activities</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedPlace.activities.map((activity) => (
                      <Badge key={activity} variant="outline">
                        {activity}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Details</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Hours:</span> {selectedPlace.hours}
                    </div>
                    <div>
                      <span className="font-medium">Fees:</span> {selectedPlace.fees}
                    </div>
                    <div>
                      <span className="font-medium">Difficulty:</span> 
                      <Badge variant="outline" className="ml-2 capitalize">
                        {selectedPlace.difficulty}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Amenities</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedPlace.amenities.map((amenity) => (
                      <Badge key={amenity} variant="secondary" className="text-xs">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                  className="flex-1"
                  onClick={() => handleGetDirections(selectedPlace)}
                >
                  <DirectionsIcon size={16} className="mr-2" />
                  Get Directions
                </Button>
                <Button variant="outline" className="flex-1">
                  <Star size={16} className="mr-2" />
                  Save
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}