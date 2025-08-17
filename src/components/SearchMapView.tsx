import { useState, useEffect, useRef, useCallback } from 'react'
import Map, { Marker, Popup, NavigationControl } from 'react-map-gl'
import type { MapRef } from 'react-map-gl'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  MapPin, 
  Crosshair,
  Star,
  Navigation as DirectionsIcon,
  X
} from '@phosphor-icons/react'
import { samplePlaces, samplePOIs, getTaxonomyById, type Place, type POI } from '@/lib/data'
import { useGeolocation } from '@/hooks/useGeolocation'
import { calculateDistance, formatDistance } from '@/lib/utils'

interface SearchMapViewProps {
  searchResults: { places: Place[], pois: POI[] }
  searchQuery: string
}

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

export default function SearchMapView({ searchResults, searchQuery }: SearchMapViewProps) {
  const mapRef = useRef<MapRef>(null)
  const [selectedItem, setSelectedItem] = useState<Place | POI | null>(null)
  const [viewState, setViewState] = useState({
    longitude: -82.3248,
    latitude: 29.6516,
    zoom: 9
  })
  
  const { location: userLocation, refreshLocation } = useGeolocation()

  // Type guard to check if selected item is a Place
  const isPlace = (item: Place | POI): item is Place => {
    return 'activities' in item && 'hours' in item && 'fees' in item
  }

  // Combine places and POIs for display
  const hasResults = searchResults.places.length > 0 || searchResults.pois.length > 0
  const placesToShow = hasResults ? searchResults.places : samplePlaces
  const poisToShow = hasResults ? searchResults.pois : samplePOIs

  // Calculate distances from user location for places
  const placesWithDistance = userLocation ? placesToShow.map(place => ({
    ...place,
    calculatedDistance: calculateDistance(userLocation[0], userLocation[1], place.lat, place.lon)
  })) : placesToShow

  // Calculate distances from user location for POIs
  const poisWithDistance = userLocation ? poisToShow.map(poi => ({
    ...poi,
    calculatedDistance: calculateDistance(userLocation[0], userLocation[1], poi.lat, poi.lon)
  })) : poisToShow

  const handleGetDirections = (item: Place | POI) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lon}`
    window.open(url, '_blank')
  }

  // Calculate center based on items to show
  useEffect(() => {
    const allItems = [...placesToShow, ...poisToShow]
    if (allItems.length > 0) {
      const avgLat = allItems.reduce((sum, item) => sum + item.lat, 0) / allItems.length
      const avgLon = allItems.reduce((sum, item) => sum + item.lon, 0) / allItems.length
      
      setViewState(prev => ({
        ...prev,
        longitude: avgLon,
        latitude: avgLat,
        zoom: userLocation ? 11 : 9
      }))
    }
    
    // Use user location if available
    if (userLocation) {
      setViewState(prev => ({
        ...prev,
        longitude: userLocation[1],
        latitude: userLocation[0],
        zoom: 11
      }))
    }
  }, [placesToShow, poisToShow, userLocation])

  const onMapLoad = useCallback(() => {
    console.log('Search map is ready')
  }, [])

  const handleCenterOnLocation = () => {
    if (userLocation) {
      setViewState(prev => ({
        ...prev,
        longitude: userLocation[1],
        latitude: userLocation[0],
        zoom: 12
      }))
    } else {
      refreshLocation()
    }
  }

  return (
    <div className="relative w-full h-full">
      {/* Map Container */}
      <div className="h-full w-full">
        <Map
          {...viewState}
          onMove={evt => setViewState(evt.viewState)}
          onLoad={onMapLoad}
          onError={(error) => {
            console.error('Search map error:', error)
          }}
          onClick={() => {
            // Close popups when clicking on map
            setSelectedItem(null)
          }}
          ref={mapRef}
          style={{ width: '100%', height: '100%' }}
          mapStyle="https://demotiles.maplibre.org/style.json"
          attributionControl={false}
          cooperativeGestures={false}
        >
          {/* Navigation Controls */}
          <NavigationControl position="bottom-right" style={{ marginBottom: '20px', marginRight: '10px' }} />
          
          {/* User location marker */}
          {userLocation && (
            <Marker
              longitude={userLocation[1]}
              latitude={userLocation[0]}
            >
              <UserLocationMarker latitude={userLocation[0]} longitude={userLocation[1]} />
            </Marker>
          )}
          
          {/* Place markers */}
          {placesWithDistance.map((place) => (
            <Marker
              key={`place-${place.id}`}
              longitude={place.lon}
              latitude={place.lat}
              onClick={(e) => {
                e.originalEvent.stopPropagation()
                setSelectedItem(place)
              }}
            >
              <PlaceMarker />
            </Marker>
          ))}

          {/* POI markers */}
          {poisWithDistance.map((poi) => (
            <Marker
              key={`poi-${poi.id}`}
              longitude={poi.lon}
              latitude={poi.lat}
              onClick={(e) => {
                e.originalEvent.stopPropagation()
                setSelectedItem(poi)
              }}
            >
              <POIMarker />
            </Marker>
          ))}

          {/* Selected Item Popup */}
          {selectedItem && (
            <Popup
              longitude={selectedItem.lon}
              latitude={selectedItem.lat}
              onClose={() => setSelectedItem(null)}
              closeButton={true}
              closeOnClick={false}
              maxWidth="320px"
            >
              <div className="p-3 min-w-64">
                <h3 className="font-semibold mb-2">{selectedItem.name}</h3>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary">
                    {isPlace(selectedItem) ? selectedItem.type : 'POI'}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Star size={14} className="text-yellow-500 fill-yellow-500" />
                    <span className="text-sm">{selectedItem.rating}</span>
                  </div>
                </div>
                {!isPlace(selectedItem) && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {selectedItem.taxonomies.map(taxonomyId => {
                      const taxonomy = getTaxonomyById(taxonomyId)
                      return taxonomy ? (
                        <Badge key={taxonomyId} variant="outline" className="text-xs">
                          {taxonomy.name}
                        </Badge>
                      ) : null
                    })}
                  </div>
                )}
                <p className="text-sm mb-3 line-clamp-2">{selectedItem.description}</p>
                <Button 
                  size="sm" 
                  onClick={() => handleGetDirections(selectedItem)}
                  className="w-full"
                >
                  <DirectionsIcon size={14} className="mr-1" />
                  Get Directions
                </Button>
              </div>
            </Popup>
          )}
        </Map>
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 space-y-2 z-10">
        <Button 
          size="icon" 
          variant="secondary" 
          className="shadow-lg"
          onClick={handleCenterOnLocation}
          title="Center on my location"
        >
          <Crosshair size={20} />
        </Button>
      </div>

      {/* Search Info */}
      <div className="absolute top-4 left-4 z-10">
        <Card className="shadow-lg">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 text-sm">
              <MapPin size={16} className="text-primary" />
              <span>
                {searchQuery 
                  ? `${searchResults.places.length + searchResults.pois.length} results for "${searchQuery}"` 
                  : `${placesToShow.length + poisToShow.length} locations`
                }
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Selected Item Detail Modal */}
      {selectedItem && (
        <div className="absolute inset-0 bg-black/50 flex items-end z-20">
          <Card className="w-full rounded-t-lg rounded-b-none max-h-[70vh] overflow-y-auto">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">{selectedItem.name}</h2>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">
                      {isPlace(selectedItem) ? selectedItem.type : 'POI'}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Star size={16} className="text-yellow-500 fill-yellow-500" />
                      <span className="font-medium">{selectedItem.rating}</span>
                    </div>
                    {selectedItem.calculatedDistance && (
                      <span className="text-sm text-muted-foreground">
                        {formatDistance(selectedItem.calculatedDistance)} away
                      </span>
                    )}
                  </div>
                </div>
                <Button 
                  size="icon" 
                  variant="ghost"
                  onClick={() => setSelectedItem(null)}
                >
                  <X size={20} />
                </Button>
              </div>

              <p className="text-muted-foreground mb-4">
                {selectedItem.description}
              </p>

              {isPlace(selectedItem) && (
                <div className="space-y-4 mb-6">
                  <div>
                    <h4 className="font-semibold mb-2">Activities</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedItem.activities.map((activity) => (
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
                        <span className="font-medium">Hours:</span> {selectedItem.hours}
                      </div>
                      <div>
                        <span className="font-medium">Fees:</span> {selectedItem.fees}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Amenities</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedItem.amenities.map((amenity) => (
                        <Badge key={amenity} variant="secondary" className="text-xs">
                          {amenity}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {!isPlace(selectedItem) && (
                <div className="space-y-4 mb-6">
                  <div>
                    <h4 className="font-semibold mb-2">Features</h4>
                    <div className="space-y-2">
                      {selectedItem.taxonomies.map(taxonomyId => {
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
                      <span className="font-medium">Lat:</span> {selectedItem.lat.toFixed(4)}, <span className="font-medium">Lon:</span> {selectedItem.lon.toFixed(4)}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <Button 
                  className="flex-1"
                  onClick={() => handleGetDirections(selectedItem)}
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