import { useState, useEffect, useRef, useCallback } from 'react'
import Map, { Marker, Popup, NavigationControl, GeolocateControl } from 'react-map-gl'
import type { MapRef } from 'react-map-gl'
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

interface MapScreenProps {}

// User location marker component
function UserLocationMarker({ latitude, longitude }: { latitude: number, longitude: number }) {
  return (
    <div 
      style={{
        width: '20px',
        height: '20px',
        background: '#036939',
        border: '3px solid white',
        borderRadius: '50%',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
        transform: 'translate(-50%, -50%)'
      }}
    />
  )
}

// Place marker component  
function PlaceMarker() {
  return (
    <div 
      className="map-marker"
      style={{
        width: '25px',
        height: '41px',
        background: '#3374FF',
        borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
        border: '2px solid white',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
        transform: 'translate(-50%, -100%)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative'
      }}
    >
      <div style={{
        width: '8px',
        height: '8px',
        background: 'white',
        borderRadius: '50%',
        marginTop: '-8px'
      }} />
    </div>
  )
}

// POI marker component
function POIMarker() {
  return (
    <div 
      className="map-marker"
      style={{
        width: '16px',
        height: '16px',
        background: '#66C800',
        border: '2px solid white',
        borderRadius: '50%',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
        transform: 'translate(-50%, -50%)',
        cursor: 'pointer'
      }}
    >
      <div style={{
        width: '6px',
        height: '6px',
        background: 'white',
        borderRadius: '50%',
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)'
      }} />
    </div>
  )
}

export default function MapScreen({}: MapScreenProps) {
  const mapRef = useRef<MapRef>(null)
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null)
  const [mapView, setMapView] = useState<'map' | 'list'>('map')
  const [centerTrigger, setCenterTrigger] = useState(0)
  const [mapError, setMapError] = useState<string | null>(null)
  const [showPOIs, setShowPOIs] = useState(true)
  const [viewState, setViewState] = useState({
    longitude: -81.5158,
    latitude: 27.6648,
    zoom: 8
  })
  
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

  // Update view state when user location changes
  useEffect(() => {
    if (userLocation && centerTrigger > 0) {
      setViewState({
        longitude: userLocation[1],
        latitude: userLocation[0],
        zoom: 12
      })
    }
  }, [userLocation, centerTrigger])

  // Initialize with user location if available
  useEffect(() => {
    if (userLocation && centerTrigger === 0) {
      setViewState({
        longitude: userLocation[1],
        latitude: userLocation[0],
        zoom: 12
      })
    }
  }, [userLocation])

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

  const onMapLoad = useCallback(() => {
    console.log('Map is ready')
  }, [])

  return (
    <div className="relative w-full h-full">
      {/* Interactive MapLibre Map */}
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
        <Map
          {...viewState}
          onMove={evt => setViewState(evt.viewState)}
          onLoad={onMapLoad}
          onError={(error) => {
            console.error('Map error:', error)
            setMapError('Failed to load map')
          }}
          onClick={() => {
            // Close popups when clicking on map
            setSelectedPlace(null)
            setSelectedPOI(null)
          }}
          ref={mapRef}
          style={{ width: '100%', height: '100%' }}
          mapStyle="https://demotiles.maplibre.org/style.json"
          attributionControl={false}
          cooperativeGestures={false}
        >
          {/* Navigation Controls */}
          <NavigationControl position="bottom-right" style={{ marginBottom: '80px', marginRight: '10px' }} />
          
          {/* Place Markers */}
          {placesWithDistance.map((place) => (
            <Marker
              key={place.id}
              longitude={place.lon}
              latitude={place.lat}
              onClick={(e) => {
                e.originalEvent.stopPropagation()
                setSelectedPlace(place)
                setSelectedPOI(null) // Close POI popup if open
              }}
            >
              <PlaceMarker />
            </Marker>
          ))}

          {/* POI Markers */}
          {showPOIs && poisWithDistance.map((poi) => (
            <Marker
              key={poi.id}
              longitude={poi.lon}
              latitude={poi.lat}
              onClick={(e) => {
                e.originalEvent.stopPropagation()
                setSelectedPOI(poi)
                setSelectedPlace(null) // Close place popup if open
              }}
            >
              <POIMarker />
            </Marker>
          ))}
          
          {/* User Location Marker */}
          {userLocation && (
            <Marker
              longitude={userLocation[1]}
              latitude={userLocation[0]}
            >
              <UserLocationMarker latitude={userLocation[0]} longitude={userLocation[1]} />
            </Marker>
          )}

          {/* Place Popup */}
          {selectedPlace && (
            <Popup
              longitude={selectedPlace.lon}
              latitude={selectedPlace.lat}
              onClose={() => setSelectedPlace(null)}
              closeButton={true}
              closeOnClick={false}
              maxWidth="320px"
            >
              <div className="p-3 min-w-72">
                <h3 className="font-semibold text-sm mb-1">{selectedPlace.name}</h3>
                <Badge variant="secondary" className="text-xs mb-2">{selectedPlace.type}</Badge>
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                  {selectedPlace.description}
                </p>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="text-xs px-2 py-1 h-auto"
                    onClick={(e) => {
                      e.stopPropagation()
                      // Keep the same place selected for detail view
                    }}
                  >
                    View Details
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="text-xs px-2 py-1 h-auto"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleGetDirections(selectedPlace)
                    }}
                  >
                    <DirectionsIcon size={12} className="mr-1" />
                    Directions
                  </Button>
                </div>
              </div>
            </Popup>
          )}

          {/* POI Popup */}
          {selectedPOI && (
            <Popup
              longitude={selectedPOI.lon}
              latitude={selectedPOI.lat}
              onClose={() => setSelectedPOI(null)}
              closeButton={true}
              closeOnClick={false}
              maxWidth="320px"
            >
              <div className="p-3 min-w-72">
                <h3 className="font-semibold text-sm mb-1">{selectedPOI.name}</h3>
                <div className="flex flex-wrap gap-1 mb-2">
                  {selectedPOI.taxonomies.map(taxonomyId => {
                    const taxonomy = getTaxonomyById(taxonomyId)
                    return taxonomy ? (
                      <Badge key={taxonomyId} variant="outline" className="text-xs">
                        {taxonomy.name}
                      </Badge>
                    ) : null
                  })}
                </div>
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                  {selectedPOI.description}
                </p>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="text-xs px-2 py-1 h-auto"
                    onClick={(e) => {
                      e.stopPropagation()
                      // Keep the same POI selected for detail view
                    }}
                  >
                    View Details
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="text-xs px-2 py-1 h-auto"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleGetDirections(selectedPOI)
                    }}
                  >
                    <DirectionsIcon size={12} className="mr-1" />
                    Directions
                  </Button>
                </div>
              </div>
            </Popup>
          )}
        </Map>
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

      {/* Selected Place Detail Modal - Only show in list view or when popup is closed */}
      {selectedPlace && mapView === 'list' && (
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

      {/* Selected POI Detail Modal - Only show in list view or when popup is closed */}
      {selectedPOI && mapView === 'list' && (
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