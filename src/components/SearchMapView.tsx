import { useState, useEffect, useMemo } from 'react'
import { Map, Marker, Popup, NavigationControl } from 'react-map-gl/maplibre'
import type { MapRef, ViewState } from 'react-map-gl/maplibre'
import Supercluster from 'supercluster'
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
import { samplePlaces, samplePOIs, getTaxonomyById, getDesignationNames, type Place, type POI } from '@/lib/data'
import { useGeolocation } from '@/hooks/useGeolocation'
import { calculateDistance, formatDistance } from '@/lib/utils'

interface SearchMapViewProps {
  searchResults: { places: Place[], pois: POI[] }
  searchQuery: string
}

interface ClusterFeature {
  type: 'Feature'
  properties: {
    cluster: boolean
    cluster_id?: number
    point_count?: number
    item: Place | POI
    itemType: 'place' | 'poi'
  }
  geometry: {
    type: 'Point'
    coordinates: [number, number]
  }
}

export default function SearchMapView({ searchResults, searchQuery }: SearchMapViewProps) {
  const [viewState, setViewState] = useState<ViewState>({
    longitude: -82.3248,
    latitude: 29.6516,
    zoom: 9
  })
  const [selectedItem, setSelectedItem] = useState<Place | POI | null>(null)
  const [popupInfo, setPopupInfo] = useState<{
    longitude: number
    latitude: number
    item: Place | POI
    itemType: 'place' | 'poi'
  } | null>(null)
  const [clusterPopupInfo, setClusterPopupInfo] = useState<{
    longitude: number
    latitude: number
    items: Array<{ item: Place | POI, itemType: 'place' | 'poi' }>
  } | null>(null)
  
  const { location: userLocation, refreshLocation } = useGeolocation()

  // Combine places and POIs for display
  const hasResults = searchResults.places.length > 0 || searchResults.pois.length > 0
  const placesToShow = hasResults ? searchResults.places : samplePlaces
  const poisToShow = hasResults ? searchResults.pois : samplePOIs

  // Calculate distances from user location for places
  const placesWithDistance = useMemo(() => 
    userLocation ? placesToShow.map(place => ({
      ...place,
      calculatedDistance: calculateDistance(userLocation[0], userLocation[1], place.lat, place.lon)
    })) : placesToShow
  , [placesToShow, userLocation])

  // Calculate distances from user location for POIs
  const poisWithDistance = useMemo(() => 
    userLocation ? poisToShow.map(poi => ({
      ...poi,
      calculatedDistance: calculateDistance(userLocation[0], userLocation[1], poi.lat, poi.lon)
    })) : poisToShow
  , [poisToShow, userLocation])

  // Create supercluster instance for POI clustering
  const supercluster = useMemo(() => new Supercluster({
    radius: 50,
    maxZoom: 16,
    minZoom: 0,
    minPoints: 2
  }), [])

  // Prepare data for clustering
  const clusterData = useMemo(() => {
    const features: ClusterFeature[] = []
    
    // Add places as features
    placesWithDistance.forEach(place => {
      features.push({
        type: 'Feature',
        properties: {
          cluster: false,
          item: place,
          itemType: 'place'
        },
        geometry: {
          type: 'Point',
          coordinates: [place.lon, place.lat]
        }
      })
    })

    // Add POIs as features
    poisWithDistance.forEach(poi => {
      features.push({
        type: 'Feature',
        properties: {
          cluster: false,
          item: poi,
          itemType: 'poi'
        },
        geometry: {
          type: 'Point',
          coordinates: [poi.lon, poi.lat]
        }
      })
    })

    return features
  }, [placesWithDistance, poisWithDistance])

  // Load data into supercluster
  useEffect(() => {
    supercluster.load(clusterData)
  }, [supercluster, clusterData])

  // Get clusters for current viewport
  const clusters = useMemo(() => {
    if (!clusterData.length) return []
    
    const bbox: [number, number, number, number] = [
      viewState.longitude - 1,
      viewState.latitude - 1,
      viewState.longitude + 1,
      viewState.latitude + 1
    ]
    
    return supercluster.getClusters(bbox, Math.floor(viewState.zoom))
  }, [supercluster, viewState, clusterData])

  // Type guard to check if selected item is a Place
  const isPlace = (item: Place | POI): item is Place => {
    return 'activities' in item && 'hours' in item && 'fees' in item
  }

  const handleGetDirections = (item: Place | POI) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lon}`
    window.open(url, '_blank')
  }

  const handleMarkerClick = (cluster: any) => {
    if (cluster.properties.cluster) {
      // Handle cluster click - get cluster points
      const clusterItems = supercluster.getLeaves(
        cluster.properties.cluster_id,
        Infinity
      ).map((leaf: any) => ({
        item: leaf.properties.item,
        itemType: leaf.properties.itemType
      }))
      
      setClusterPopupInfo({
        longitude: cluster.geometry.coordinates[0],
        latitude: cluster.geometry.coordinates[1],
        items: clusterItems
      })
      setPopupInfo(null)
    } else {
      // Handle individual marker click
      setPopupInfo({
        longitude: cluster.geometry.coordinates[0],
        latitude: cluster.geometry.coordinates[1],
        item: cluster.properties.item,
        itemType: cluster.properties.itemType
      })
      setClusterPopupInfo(null)
    }
  }

  const handleZoomToCluster = (cluster: any) => {
    const expansionZoom = Math.min(
      supercluster.getClusterExpansionZoom(cluster.properties.cluster_id),
      16
    )
    
    setViewState({
      ...viewState,
      longitude: cluster.geometry.coordinates[0],
      latitude: cluster.geometry.coordinates[1],
      zoom: expansionZoom
    })
    setClusterPopupInfo(null)
  }

  const handleCenterOnLocation = () => {
    if (userLocation) {
      setViewState({
        ...viewState,
        longitude: userLocation[1],
        latitude: userLocation[0],
        zoom: 12
      })
    } else {
      refreshLocation()
    }
  }

  // Update map center when data changes
  useEffect(() => {
    const allItems = [...placesToShow, ...poisToShow]
    if (allItems.length > 0 && !userLocation) {
      const avgLat = allItems.reduce((sum, item) => sum + item.lat, 0) / allItems.length
      const avgLon = allItems.reduce((sum, item) => sum + item.lon, 0) / allItems.length
      
      setViewState(prev => ({
        ...prev,
        longitude: avgLon,
        latitude: avgLat,
        zoom: 9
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

  const UserLocationMarker = () => (
    <div className="relative">
      <div className="w-5 h-5 bg-primary border-2 border-white rounded-full animate-pulse flex items-center justify-center">
        <div className="w-2 h-2 bg-white rounded-full"></div>
      </div>
    </div>
  )

  const PlaceMarker = ({ place }: { place: Place }) => (
    <div className="cursor-pointer transform hover:scale-110 transition-transform">
      <svg width="24" height="24" viewBox="0 0 24 24">
        <path 
          d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" 
          fill="#036939" 
          stroke="white" 
          strokeWidth="2"
        />
        <circle cx="12" cy="9" r="2.5" fill="white" />
      </svg>
    </div>
  )

  const POIMarker = ({ poi }: { poi: POI }) => (
    <div className="cursor-pointer transform hover:scale-110 transition-transform">
      <svg width="16" height="16" viewBox="0 0 16 16">
        <circle cx="8" cy="8" r="7" fill="#66C800" stroke="white" strokeWidth="2" />
        <circle cx="8" cy="8" r="3" fill="white" />
      </svg>
    </div>
  )

  const ClusterMarker = ({ pointCount }: { pointCount: number }) => (
    <div className="cursor-pointer transform hover:scale-110 transition-transform">
      <svg width="24" height="24" viewBox="0 0 24 24">
        <path 
          d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" 
          fill="#353535" 
          stroke="white" 
          strokeWidth="2"
        />
        <text 
          x="12" 
          y="12" 
          textAnchor="middle" 
          fill="white" 
          fontFamily="Arial, sans-serif" 
          fontWeight="bold" 
          fontSize="7"
        >
          {pointCount}
        </text>
      </svg>
    </div>
  )

  return (
    <div className="relative w-full h-full">
      {/* Map Container */}
      <div className="h-full w-full relative">
        <Map
          {...viewState}
          onMove={evt => setViewState(evt.viewState)}
          style={{ width: '100%', height: '100%' }}
          mapStyle={{
            version: 8,
            sources: {
              'raster-tiles': {
                type: 'raster',
                tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
                tileSize: 256,
                attribution: '© OpenStreetMap contributors'
              }
            },
            layers: [
              {
                id: 'simple-tiles',
                type: 'raster',
                source: 'raster-tiles',
                minzoom: 0,
                maxzoom: 22
              }
            ]
          }}
          onClick={() => {
            setPopupInfo(null)
            setClusterPopupInfo(null)
          }}
        >
          {/* Navigation Controls */}
          <NavigationControl position="bottom-right" />
          
          {/* User location marker */}
          {userLocation && (
            <Marker
              longitude={userLocation[1]}
              latitude={userLocation[0]}
            >
              <UserLocationMarker />
            </Marker>
          )}
          
          {/* Render clusters and markers */}
          {clusters.map((cluster: any) => {
            const [longitude, latitude] = cluster.geometry.coordinates
            const { cluster: isCluster, point_count: pointCount } = cluster.properties

            if (isCluster) {
              return (
                <Marker
                  key={`cluster-${cluster.properties.cluster_id}`}
                  longitude={longitude}
                  latitude={latitude}
                  onClick={(e) => {
                    e.originalEvent.stopPropagation()
                    handleMarkerClick(cluster)
                  }}
                >
                  <ClusterMarker pointCount={pointCount} />
                </Marker>
              )
            }

            const { item, itemType } = cluster.properties
            return (
              <Marker
                key={`${itemType}-${item.id}`}
                longitude={longitude}
                latitude={latitude}
                onClick={(e) => {
                  e.originalEvent.stopPropagation()
                  handleMarkerClick(cluster)
                }}
              >
                {itemType === 'place' ? (
                  <PlaceMarker place={item} />
                ) : (
                  <POIMarker poi={item} />
                )}
              </Marker>
            )
          })}

          {/* Regular popup for individual items */}
          {popupInfo && (
            <Popup
              longitude={popupInfo.longitude}
              latitude={popupInfo.latitude}
              onClose={() => setPopupInfo(null)}
              closeButton={true}
              closeOnClick={false}
              maxWidth="300px"
            >
              <div className="p-3 min-w-64">
                <h3 className="font-semibold mb-2">{popupInfo.item.name}</h3>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary">
                    {isPlace(popupInfo.item) 
                      ? (popupInfo.item.designations && popupInfo.item.designations.length > 0 
                          ? getDesignationNames(popupInfo.item.designations).join(', ')
                          : 'Unknown') 
                      : 'POI'
                    }
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Star size={14} className="text-yellow-500 fill-yellow-500" />
                    <span className="text-sm">{popupInfo.item.rating}</span>
                  </div>
                </div>
                {!isPlace(popupInfo.item) && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {popupInfo.item.taxonomies.map(taxonomyId => {
                      const taxonomy = getTaxonomyById(taxonomyId)
                      return taxonomy ? (
                        <Badge key={taxonomyId} variant="outline" className="text-xs">
                          {taxonomy.name}
                        </Badge>
                      ) : null
                    })}
                  </div>
                )}
                <p className="text-sm mb-3 line-clamp-2">{popupInfo.item.description}</p>
                <Button 
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => handleGetDirections(popupInfo.item)}
                >
                  Get Directions
                </Button>
              </div>
            </Popup>
          )}

          {/* Cluster popup */}
          {clusterPopupInfo && (
            <Popup
              longitude={clusterPopupInfo.longitude}
              latitude={clusterPopupInfo.latitude}
              onClose={() => setClusterPopupInfo(null)}
              closeButton={true}
              closeOnClick={false}
              maxWidth="320px"
            >
              <div className="p-3 min-w-72 max-h-60 overflow-y-auto">
                <h3 className="font-semibold text-sm mb-3">{clusterPopupInfo.items.length} Items</h3>
                <div className="space-y-2 mb-3">
                  {clusterPopupInfo.items.map(({ item, itemType }, index) => {
                    const taxonomyBadges = !isPlace(item) ? item.taxonomies.map(taxonomyId => {
                      const taxonomy = getTaxonomyById(taxonomyId)
                      return taxonomy ? taxonomy.name : ''
                    }).filter(Boolean).join(', ') : ''

                    return (
                      <div key={`${itemType}-${item.id}-${index}`} className="border-b border-gray-100 pb-2 mb-2 last:border-b-0 last:pb-0 last:mb-0">
                        <h4 className="font-medium text-sm">{item.name}</h4>
                        {taxonomyBadges && <p className="text-xs text-gray-600 mb-1">{taxonomyBadges}</p>}
                        <p className="text-xs text-gray-500 line-clamp-1">{item.description}</p>
                      </div>
                    )
                  })}
                </div>
                <Button 
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => {
                    // Find the cluster and zoom to it
                    const clusterToZoom = clusters.find((c: any) => 
                      c.geometry.coordinates[0] === clusterPopupInfo.longitude &&
                      c.geometry.coordinates[1] === clusterPopupInfo.latitude
                    )
                    if (clusterToZoom) {
                      handleZoomToCluster(clusterToZoom)
                    }
                  }}
                >
                  Zoom to View All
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
                      {isPlace(selectedItem) 
                        ? (selectedItem.designations && selectedItem.designations.length > 0 
                            ? getDesignationNames(selectedItem.designations).join(', ')
                            : 'Unknown') 
                        : 'POI'
                      }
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
                    <h4 className="font-semibold mb-2">Designations</h4>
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