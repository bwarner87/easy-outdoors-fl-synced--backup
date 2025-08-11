import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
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

// Component to handle map centering and location
function MapController({ userLocation, selectedPlace }: { userLocation: [number, number] | null, selectedPlace: Place | null }) {
  const map = useMap()
  
  useEffect(() => {
    if (selectedPlace) {
      map.setView([selectedPlace.lat, selectedPlace.lon], 13)
    } else if (userLocation) {
      map.setView(userLocation, 10)
    }
  }, [map, userLocation, selectedPlace])
  
  return null
}

export default function MapScreen() {
  const [layers, setLayers] = useState({
    trails: true,
    parking: true,
    restrooms: false,
    water: true
  })
  
  const { location: userLocation, error: locationError, refreshLocation } = useGeolocation()
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [showLayerControls, setShowLayerControls] = useState(false)
  const [favorites] = useKV('favoritePlaces', [])
  const mapRef = useRef(null)

  // Calculate distances from user location
  const placesWithDistance = userLocation ? samplePlaces.map(place => ({
    ...place,
    calculatedDistance: calculateDistance(userLocation[0], userLocation[1], place.lat, place.lon)
  })) : samplePlaces

  const toggleLayer = (layer: keyof typeof layers) => {
    setLayers(prev => ({ ...prev, [layer]: !prev[layer] }))
  }

  const handleGetDirections = (place: Place) => {
    // Open in device's default navigation app
    const url = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lon}&destination_place_id=${place.name}`
    window.open(url, '_blank')
  }

  const centerOnUserLocation = () => {
    if (userLocation && mapRef.current) {
      const map = mapRef.current as any
      map.setView(userLocation, 12)
    } else {
      refreshLocation()
    }
  }

  const getPlaceIcon = (place: Place) => {
    const color = place.type === 'spring' ? '#0ea5e9' : 
                  place.type === 'preserve' ? '#22c55e' : 
                  place.type === 'cave' ? '#8b5cf6' : '#036939'
    
    return L.divIcon({
      html: `<div class="w-6 h-6 rounded-full border-2 border-white shadow-lg flex items-center justify-center" style="background-color: ${color}">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" class="text-white">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
        </svg>
      </div>`,
      className: 'custom-marker',
      iconSize: [24, 24],
      iconAnchor: [12, 24],
      popupAnchor: [0, -24]
    })
  }

  const nearestPlace = userLocation && placesWithDistance.length > 0 
    ? placesWithDistance.reduce((nearest, place) => 
        (place.calculatedDistance || 0) < (nearest.calculatedDistance || Infinity) ? place : nearest
      ) 
    : null

  return (
    <div className="relative h-full">
      {/* Map Container */}
      <div className="h-full">
        <MapContainer
          ref={mapRef}
          center={userLocation || [29.6516, -82.3248]}
          zoom={10}
          style={{ height: '100%', width: '100%' }}
          className="z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          <MapController userLocation={userLocation} selectedPlace={selectedPlace} />
          
          {/* User location marker */}
          {userLocation && (
            <Marker 
              position={userLocation}
              icon={L.divIcon({
                html: `<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>`,
                className: 'user-location-marker',
                iconSize: [16, 16],
                iconAnchor: [8, 8]
              })}
            >
              <Popup>
                <div className="text-center">
                  <strong>Your Location</strong>
                </div>
              </Popup>
            </Marker>
          )}
          
          {/* Place markers */}
          {placesWithDistance.map((place) => (
            <Marker
              key={place.id}
              position={[place.lat, place.lon]}
              icon={getPlaceIcon(place)}
              eventHandlers={{
                click: () => setSelectedPlace(place)
              }}
            >
              <Popup>
                <div className="w-64 max-w-sm">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-base mb-1">{place.name}</h3>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary" className="text-xs">
                          {place.type}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <Star size={12} className="text-yellow-500 fill-yellow-500" />
                          <span className="text-sm text-muted-foreground">{place.rating}</span>
                        </div>
                        {place.calculatedDistance && (
                          <span className="text-sm text-muted-foreground">
                            {formatDistance(place.calculatedDistance)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {place.description}
                  </p>
                  
                  <div className="flex flex-wrap gap-1 mb-3">
                    {place.activities.slice(0, 3).map((activity) => (
                      <Badge key={activity} variant="outline" className="text-xs">
                        {activity}
                      </Badge>
                    ))}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleGetDirections(place)}
                    >
                      <DirectionsIcon size={14} className="mr-1" />
                      Directions
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setSelectedPlace(place)}
                    >
                      <Info size={14} className="mr-1" />
                      Details
                    </Button>
                  </div>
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
          onClick={centerOnUserLocation}
          title="Center on my location"
        >
          <Crosshair size={20} />
        </Button>
        <Button 
          size="icon" 
          variant="secondary" 
          className="shadow-lg"
          onClick={() => setShowLayerControls(!showLayerControls)}
          title="Map layers"
        >
          <Layers size={20} />
        </Button>
      </div>

      {/* Layer Controls */}
      {showLayerControls && (
        <Card className="absolute bottom-24 left-4 right-4 shadow-lg z-10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold flex items-center gap-2">
                <Layers size={16} />
                Map Layers
              </h4>
              <Button 
                size="icon" 
                variant="ghost" 
                onClick={() => setShowLayerControls(false)}
              >
                <X size={16} />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(layers).map(([layer, enabled]) => (
                <Button
                  key={layer}
                  variant={enabled ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleLayer(layer as keyof typeof layers)}
                  className="justify-start"
                >
                  {layer.charAt(0).toUpperCase() + layer.slice(1)}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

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