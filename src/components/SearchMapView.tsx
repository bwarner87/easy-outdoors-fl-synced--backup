import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  MapPin, 
  Navigation, 
  Crosshair,
  Star,
  Navigation as DirectionsIcon,
  X
} from '@phosphor-icons/react'
import { samplePlaces, samplePOIs, type Place, type POI } from '@/lib/data'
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

interface SearchMapViewProps {
  searchResults: { places: Place[], pois: POI[] }
  searchQuery: string
}

export default function SearchMapView({ searchResults, searchQuery }: SearchMapViewProps) {
  const [selectedItem, setSelectedItem] = useState<Place | POI | null>(null)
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

  // Default map center (Gainesville, FL area)
  const defaultCenter: [number, number] = [29.6516, -82.3248]
  
  // Calculate center based on items to show
  let mapCenter = defaultCenter
  const allItems = [...placesToShow, ...poisToShow]
  if (allItems.length > 0) {
    const avgLat = allItems.reduce((sum, item) => sum + item.lat, 0) / allItems.length
    const avgLon = allItems.reduce((sum, item) => sum + item.lon, 0) / allItems.length
    mapCenter = [avgLat, avgLon]
  }
  
  // Use user location if available
  if (userLocation) {
    mapCenter = userLocation
  }

  return (
    <div className="relative w-full h-full">
      {/* Map Container */}
      <div className="h-full w-full">
        <MapContainer
          center={mapCenter}
          zoom={userLocation ? 11 : 9}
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
              key={`place-${place.id}`}
              position={[place.lat, place.lon]}
              eventHandlers={{
                click: () => setSelectedItem(place)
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

          {/* POI markers */}
          {poisWithDistance.map((poi) => (
            <Marker
              key={`poi-${poi.id}`}
              position={[poi.lat, poi.lon]}
              eventHandlers={{
                click: () => setSelectedItem(poi)
              }}
            >
              <Popup>
                <div className="w-64">
                  <h3 className="font-semibold mb-2">{poi.name}</h3>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">POI</Badge>
                    <span>⭐ {poi.rating}</span>
                  </div>
                  <p className="text-sm mb-3">{poi.description}</p>
                  <Button 
                    size="sm" 
                    onClick={() => handleGetDirections(poi)}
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

      {/* Search Info */}
      <div className="absolute top-4 left-4 z-10">
        <Card className="shadow-lg">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 text-sm">
              <MapPin size={16} className="text-primary" />
              <span>
                {searchQuery 
                  ? `${searchResults.length} results for "${searchQuery}"` 
                  : `${placesToShow.length} places`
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
                      <div>
                        <span className="font-medium">Difficulty:</span> 
                        <Badge variant="outline" className="ml-2 capitalize">
                          {selectedItem.difficulty}
                        </Badge>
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