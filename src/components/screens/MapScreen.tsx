import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  MapPin, 
  Navigation, 
  Crosshair,
  Layers,
  Info,
  Star,
  Navigation as DirectionsIcon,
  X
} from '@phosphor-icons/react'
import { samplePlaces, type Place } from '@/lib/data'
import { useKV } from '@github/spark/hooks'
import { useGeolocation } from '@/hooks/useGeolocation'
import { calculateDistance, formatDistance } from '@/lib/utils'
import L from 'leaflet'

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

export default function MapScreen() {
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [showLayerControls, setShowLayerControls] = useState(false)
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

  const nearestPlace = userLocation && placesWithDistance.length > 0 
    ? placesWithDistance.reduce((nearest, place) => 
        (place.calculatedDistance || 0) < (nearest.calculatedDistance || Infinity) ? place : nearest
      ) 
    : null

  // Default map center (Gainesville, FL area)
  const defaultCenter: [number, number] = [29.6516, -82.3248]
  const mapCenter = userLocation || defaultCenter

  return (
    <div className="relative w-full" style={{ height: 'calc(100vh - 140px)' }}>
      {/* Map Container */}
      <div className="h-full w-full">
        <MapContainer
          center={mapCenter}
          zoom={10}
          style={{ height: '100%', width: '100%' }}
          className="z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* User location marker */}
          {userLocation && (
            <Marker position={userLocation}>
              <Popup>Your Location</Popup>
            </Marker>
          )}
          
          {/* Place markers */}
          {placesWithDistance.map((place) => (
            <Marker
              key={place.id}
              position={[place.lat, place.lon]}
              eventHandlers={{
                click: () => setSelectedPlace(place)
              }}
            >
              <Popup>
                <div className="w-64">
                  <h3 className="font-semibold mb-2">{place.name}</h3>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">{place.type}</Badge>
                    <span>⭐ {place.rating}</span>
                  </div>
                  <p className="text-sm mb-3">{place.description}</p>
                  <Button 
                    size="sm" 
                    onClick={() => handleGetDirections(place)}
                    className="w-full"
                  >
                    Get Directions
                  </Button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 space-y-2 z-10">
        <Button 
          size="icon" 
          variant="secondary" 
          className="shadow-lg"
          onClick={refreshLocation}
          title="Center on my location"
        >
          <Crosshair size={20} />
        </Button>
      </div>

      {/* Quick Info */}
      <div className="absolute top-4 left-4 z-10">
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
      <div className="absolute bottom-24 left-4 z-10">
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

      {/* Selected Place Detail Modal */}
      {selectedPlace && (
        <div className="absolute inset-0 bg-black/50 flex items-end z-20">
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