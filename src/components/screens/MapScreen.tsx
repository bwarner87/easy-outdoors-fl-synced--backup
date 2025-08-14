import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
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
  X,
  TreeEvergreen
} from '@phosphor-icons/react'
import { samplePlaces, getAllPOIs, getTaxonomyById, type Place, type POI } from '@/lib/data'
import { useGeolocation } from '@/hooks/useGeolocation'
import { calculateDistance, formatDistance } from '@/lib/utils'

// Fix Leaflet default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Custom icon for places - simplified
const placeIcon = L.icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

// Custom icon for POIs - smaller and different color
const poiIcon = L.icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjciIGZpbGw9IiM2NkM4MDAiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMiIvPgo8Y2lyY2xlIGN4PSI4IiBjeT0iOCIgcj0iMyIgZmlsbD0id2hpdGUiLz4KPC9zdmc+',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
  popupAnchor: [0, -8],
})

// Custom icon for user location - simplified  
const userLocationIcon = L.divIcon({
  html: '<div style="width: 20px; height: 20px; background: #036939; border: 3px solid white; border-radius: 50%; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
  className: 'user-location-marker',
  iconSize: [20, 20],
  iconAnchor: [10, 10]
})

// Component to handle map events and center on user location
function MapController({ userLocation, centerTrigger }: { userLocation: [number, number] | null, centerTrigger: number }) {
  const map = useMap()

  useEffect(() => {
    if (userLocation && centerTrigger > 0) {
      map.setView(userLocation, 12)
    }
  }, [map, userLocation, centerTrigger])

  return null
}

export default function MapScreen() {
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null)
  const [mapView, setMapView] = useState<'map' | 'list'>('map')
  const [centerTrigger, setCenterTrigger] = useState(0)
  const [mapError, setMapError] = useState<string | null>(null)
  const [showPOIs, setShowPOIs] = useState(true)
  const { location: userLocation, error: locationError, refreshLocation } = useGeolocation()

  // Get POIs data
  const allPOIs = getAllPOIs()

  // Default center of Florida
  const floridaCenter: [number, number] = [27.6648, -81.5158]
  const mapCenter = userLocation || floridaCenter

  // Calculate distances from user location
  const placesWithDistance = userLocation ? samplePlaces.map(place => ({
    ...place,
    calculatedDistance: calculateDistance(userLocation[0], userLocation[1], place.lat, place.lon)
  })) : samplePlaces

  const poisWithDistance = userLocation ? allPOIs.map(poi => ({
    ...poi,
    calculatedDistance: calculateDistance(userLocation[0], userLocation[1], poi.lat, poi.lon)
  })) : allPOIs

  const handleGetDirections = (item: Place | POI) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lon}`
    window.open(url, '_blank')
  }

  const handleCenterOnLocation = () => {
    if (userLocation) {
      setCenterTrigger(prev => prev + 1)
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
    <div className="relative w-full h-full">
      {/* Interactive Leaflet Map */}
      {mapError ? (
        <div className="h-full w-full bg-muted flex items-center justify-center">
          <div className="text-center p-4">
            <h3 className="text-lg font-semibold mb-2">Map Loading Error</h3>
            <p className="text-muted-foreground mb-4">{mapError}</p>
            <Button onClick={() => setMapError(null)}>
              Retry
            </Button>
          </div>
        </div>
      ) : (
        <MapContainer
          key="florida-map"
          center={mapCenter}
          zoom={userLocation ? 12 : 8}
          style={{ height: '100%', width: '100%' }}
          className="z-10"
          whenReady={() => console.log('Map is ready')}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            errorTileUrl="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjU2IiBoZWlnaHQ9IjI1NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjU2IiBoZWlnaHQ9IjI1NiIgZmlsbD0iI2Y5ZmFmYiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0iY2VudHJhbCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzk0YTNiOCI+TWFwIFRpbGU8L3RleHQ+PC9zdmc+"
          />
          
          <MapController userLocation={userLocation} centerTrigger={centerTrigger} />
          
          {/* Place Markers */}
          {placesWithDistance.map((place) => (
            <Marker 
              key={place.id} 
              position={[place.lat, place.lon]}
              icon={placeIcon}
              eventHandlers={{
                click: () => setSelectedPlace(place)
              }}
            >
              <Popup>
                <div className="p-2 min-w-48">
                  <h3 className="font-semibold text-sm mb-1">{place.name}</h3>
                  <Badge variant="secondary" className="text-xs mb-2">{place.type}</Badge>
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                    {place.description}
                  </p>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="text-xs px-2 py-1 h-auto"
                      onClick={() => setSelectedPlace(place)}
                    >
                      View Details
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-xs px-2 py-1 h-auto"
                      onClick={() => handleGetDirections(place)}
                    >
                      <DirectionsIcon size={12} className="mr-1" />
                      Directions
                    </Button>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* POI Markers */}
          {showPOIs && poisWithDistance.map((poi) => (
            <Marker 
              key={poi.id} 
              position={[poi.lat, poi.lon]}
              icon={poiIcon}
              eventHandlers={{
                click: () => setSelectedPOI(poi)
              }}
            >
              <Popup>
                <div className="p-2 min-w-48">
                  <h3 className="font-semibold text-sm mb-1">{poi.name}</h3>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {poi.taxonomies.map(taxonomyId => {
                      const taxonomy = getTaxonomyById(taxonomyId)
                      return taxonomy ? (
                        <Badge key={taxonomyId} variant="outline" className="text-xs">
                          {taxonomy.name}
                        </Badge>
                      ) : null
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                    {poi.description}
                  </p>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="text-xs px-2 py-1 h-auto"
                      onClick={() => setSelectedPOI(poi)}
                    >
                      View Details
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="text-xs px-2 py-1 h-auto"
                      onClick={() => handleGetDirections(poi)}
                    >
                      <DirectionsIcon size={12} className="mr-1" />
                      Directions
                    </Button>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
          
          {/* User Location Marker */}
          {userLocation && (
            <Marker 
              position={userLocation}
              icon={userLocationIcon}
            >
              <Popup>
                <div className="text-center p-2">
                  <div className="text-sm font-medium">Your Location</div>
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      )}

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
          variant={showPOIs ? "default" : "secondary"}
          className="shadow-lg"
          onClick={() => setShowPOIs(!showPOIs)}
          title="Toggle POIs"
        >
          <TreeEvergreen size={20} />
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
                <span className="font-medium">{placesWithDistance.length}</span>
                <span className="text-muted-foreground">Places</span>
              </div>
              {showPOIs && (
                <div className="flex items-center gap-1">
                  <TreeEvergreen size={16} className="text-secondary" />
                  <span className="font-medium">{poisWithDistance.length}</span>
                  <span className="text-muted-foreground">POIs</span>
                </div>
              )}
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

      {/* Selected POI Detail Modal */}
      {selectedPOI && (
        <div className="absolute inset-0 bg-black/50 flex items-end z-40">
          <Card className="w-full rounded-t-lg rounded-b-none max-h-[70vh] overflow-y-auto">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">{selectedPOI.name}</h2>
                  <div className="flex items-center gap-2 mb-2">
                    {selectedPOI.taxonomies.map(taxonomyId => {
                      const taxonomy = getTaxonomyById(taxonomyId)
                      return taxonomy ? (
                        <Badge key={taxonomyId} variant="secondary">
                          {taxonomy.name}
                        </Badge>
                      ) : null
                    })}
                    <div className="flex items-center gap-1">
                      <Star size={16} className="text-yellow-500 fill-yellow-500" />
                      <span className="font-medium">{selectedPOI.rating}</span>
                    </div>
                    {selectedPOI.calculatedDistance && (
                      <span className="text-sm text-muted-foreground">
                        {formatDistance(selectedPOI.calculatedDistance)} away
                      </span>
                    )}
                  </div>
                </div>
                <Button 
                  size="icon" 
                  variant="ghost"
                  onClick={() => setSelectedPOI(null)}
                >
                  <X size={20} />
                </Button>
              </div>

              <p className="text-muted-foreground mb-4">
                {selectedPOI.description}
              </p>

              <div className="space-y-4 mb-6">
                <div>
                  <h4 className="font-semibold mb-2">Features</h4>
                  <div className="space-y-2">
                    {selectedPOI.taxonomies.map(taxonomyId => {
                      const taxonomy = getTaxonomyById(taxonomyId)
                      return taxonomy ? (
                        <div key={taxonomyId} className="border-l-2 border-primary/30 pl-3">
                          <h5 className="font-medium text-sm">{taxonomy.name}</h5>
                          <p className="text-xs text-muted-foreground">{taxonomy.description}</p>
                        </div>
                      ) : null
                    })}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Coordinates</h4>
                  <div className="text-sm">
                    <span className="font-medium">Lat:</span> {selectedPOI.lat.toFixed(4)}, <span className="font-medium">Lon:</span> {selectedPOI.lon.toFixed(4)}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                  className="flex-1"
                  onClick={() => handleGetDirections(selectedPOI)}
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