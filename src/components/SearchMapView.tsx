import { useState, useMemo, useRef } from 'react'
import { Map, Marker, Popup, NavigationControl } from 'react-map-gl/maplibre'
import type { MapRef, ViewState } from 'react-map-gl/maplibre'
import Supercluster from 'supercluster'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  MapPin, 
  Navigation as DirectionsIcon,
  X
} from '@phosphor-icons/react'
import { samplePlaces, samplePOIs, getTaxonomyById, getDesignationNames, type Place, type POI } from '@/lib/data'

interface SearchMapViewProps {
  searchResults: { places: Place[], pois: POI[] }
  searchQuery: string
  onPlaceSelect?: (place: Place) => void
  onPOISelect?: (poi: POI) => void
}

interface ClusterFeature {
  type: 'Feature'
  properties: {
    cluster: boolean
    cluster_id?: number
    point_count?: number
    item?: Place | POI
    itemType?: 'place' | 'poi'
    placeCount?: number
    poiCount?: number
  }
  geometry: {
    type: 'Point'
    coordinates: [number, number]
  }
}

interface PopupData {
  item: Place | POI
  itemType: 'place' | 'poi'
  longitude: number
  latitude: number
}

export default function SearchMapView({ searchResults, searchQuery, onPlaceSelect, onPOISelect }: SearchMapViewProps) {
  const mapRef = useRef<MapRef>(null)
  const [viewState, setViewState] = useState<ViewState>({
    longitude: -82.3248,
    latitude: 29.6516,
    zoom: 9
  })
  const [popupData, setPopupData] = useState<PopupData | null>(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  
  // Combine places and POIs for display
  const hasResults = searchResults.places.length > 0 || searchResults.pois.length > 0
  const placesToShow = hasResults ? searchResults.places : samplePlaces.slice(0, 5)
  const poisToShow = hasResults ? searchResults.pois : samplePOIs.slice(0, 5)

  // Create separate cluster instances for places and POIs
  const placeClusters = useMemo(() => {
    try {
      const cluster = new Supercluster({
        radius: 40,
        maxZoom: 16,
        minZoom: 3,
        minPoints: 2
      })

      const features: ClusterFeature[] = placesToShow.map(place => ({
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
      }))

      if (features.length > 0) {
        cluster.load(features)
      }
      return cluster
    } catch (error) {
      console.warn('Error creating place clusters:', error)
      return new Supercluster()
    }
  }, [placesToShow])

  const poiClusters = useMemo(() => {
    try {
      const cluster = new Supercluster({
        radius: 40,
        maxZoom: 16,
        minZoom: 3,
        minPoints: 2
      })

      const features: ClusterFeature[] = poisToShow.map(poi => ({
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
      }))

      if (features.length > 0) {
        cluster.load(features)
      }
      return cluster
    } catch (error) {
      console.warn('Error creating POI clusters:', error)
      return new Supercluster()
    }
  }, [poisToShow])

  // Get visible clusters and markers for current viewport
  const visiblePlaces = useMemo(() => {
    if (!mapRef.current || !mapLoaded) return []
    
    try {
      const bounds = mapRef.current.getBounds()
      if (!bounds) return []

      const clusters = placeClusters.getClusters(
        [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()],
        Math.floor(viewState.zoom)
      )
      return clusters || []
    } catch (error) {
      console.warn('Error getting place clusters:', error)
      return []
    }
  }, [placeClusters, viewState.zoom, viewState.longitude, viewState.latitude, mapLoaded])

  const visiblePOIs = useMemo(() => {
    if (!mapRef.current || !mapLoaded) return []
    
    try {
      const bounds = mapRef.current.getBounds()
      if (!bounds) return []

      const clusters = poiClusters.getClusters(
        [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()],
        Math.floor(viewState.zoom)
      )
      return clusters || []
    } catch (error) {
      console.warn('Error getting POI clusters:', error)
      return []
    }
  }, [poiClusters, viewState.zoom, viewState.longitude, viewState.latitude, mapLoaded])

  const handleClusterClick = (clusterId: number, longitude: number, latitude: number, clusterType: 'place' | 'poi') => {
    const cluster = clusterType === 'place' ? placeClusters : poiClusters
    const expansionZoom = cluster.getClusterExpansionZoom(clusterId)
    
    setViewState({
      ...viewState,
      longitude,
      latitude,
      zoom: Math.min(expansionZoom, 16)
    })
  }

  const handleMarkerClick = (item: Place | POI, itemType: 'place' | 'poi') => {
    setPopupData({
      item,
      itemType,
      longitude: item.lon,
      latitude: item.lat
    })
  }

  const renderPlaceMarker = (feature: ClusterFeature, index: number) => {
    const [longitude, latitude] = feature.geometry.coordinates
    const { cluster, cluster_id, point_count, item } = feature.properties

    if (cluster && cluster_id !== undefined && point_count !== undefined) {
      // Render place cluster
      return (
        <Marker
          key={`place-cluster-${cluster_id}`}
          longitude={longitude}
          latitude={latitude}
        >
          <div 
            className="cursor-pointer flex items-center justify-center bg-primary text-primary-foreground rounded-full border-2 border-white shadow-lg font-bold"
            style={{
              width: Math.max(30, Math.min(50, 20 + Math.log(point_count) * 8)),
              height: Math.max(30, Math.min(50, 20 + Math.log(point_count) * 8))
            }}
            onClick={() => handleClusterClick(cluster_id, longitude, latitude, 'place')}
          >
            {point_count}
          </div>
        </Marker>
      )
    } else if (item) {
      // Render individual place marker
      return (
        <Marker
          key={`place-${item.id}`}
          longitude={longitude}
          latitude={latitude}
        >
          <div 
            className="cursor-pointer"
            onClick={() => handleMarkerClick(item, 'place')}
          >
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
        </Marker>
      )
    }
    return null
  }

  const renderPOIMarker = (feature: ClusterFeature, index: number) => {
    const [longitude, latitude] = feature.geometry.coordinates
    const { cluster, cluster_id, point_count, item } = feature.properties

    if (cluster && cluster_id !== undefined && point_count !== undefined) {
      // Render POI cluster
      return (
        <Marker
          key={`poi-cluster-${cluster_id}`}
          longitude={longitude}
          latitude={latitude}
        >
          <div 
            className="cursor-pointer flex items-center justify-center bg-accent text-accent-foreground rounded-full border-2 border-white shadow-lg font-bold"
            style={{
              width: Math.max(26, Math.min(46, 18 + Math.log(point_count) * 6)),
              height: Math.max(26, Math.min(46, 18 + Math.log(point_count) * 6))
            }}
            onClick={() => handleClusterClick(cluster_id, longitude, latitude, 'poi')}
          >
            {point_count}
          </div>
        </Marker>
      )
    } else if (item) {
      // Render individual POI marker
      return (
        <Marker
          key={`poi-${item.id}`}
          longitude={longitude}
          latitude={latitude}
        >
          <div 
            className="cursor-pointer"
            onClick={() => handleMarkerClick(item, 'poi')}
          >
            <svg width="16" height="16" viewBox="0 0 16 16">
              <circle cx="8" cy="8" r="7" fill="#66C800" stroke="white" strokeWidth="2" />
              <circle cx="8" cy="8" r="3" fill="white" />
            </svg>
          </div>
        </Marker>
      )
    }
    return null
  }

  return (
    <div className="relative w-full h-full">
      {/* Map Container */}
      <div className="absolute inset-0 w-full h-full">
        <Map
          ref={mapRef}
          {...viewState}
          onMove={evt => setViewState(evt.viewState)}
          onLoad={() => setMapLoaded(true)}
          style={{ width: '100%', height: '100%' }}
          mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
        >
          <NavigationControl position="bottom-right" />
          
          {/* Render clustered places */}
          {visiblePlaces && visiblePlaces.length > 0 && visiblePlaces.map((feature, index) => renderPlaceMarker(feature, index))}
          
          {/* Render clustered POIs */}
          {visiblePOIs && visiblePOIs.length > 0 && visiblePOIs.map((feature, index) => renderPOIMarker(feature, index))}

          {/* Popup for individual markers */}
          {popupData && (
            <Popup
              longitude={popupData.longitude}
              latitude={popupData.latitude}
              anchor="bottom"
              onClose={() => setPopupData(null)}
              closeButton={false}
              className="z-50"
            >
              <div className="p-3 min-w-[200px]">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-sm leading-tight pr-2">
                    {popupData.item.name}
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPopupData(null)}
                    className="h-6 w-6 p-0 flex-shrink-0"
                  >
                    <X size={12} />
                  </Button>
                </div>
                
                {popupData.itemType === 'place' && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1">
                      {getDesignationNames((popupData.item as Place).designations || []).map((designation) => (
                        <Badge key={designation} variant="secondary" className="text-xs">
                          {designation}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {(popupData.item as Place).description}
                    </p>
                  </div>
                )}

                {popupData.itemType === 'poi' && (
                  <div className="space-y-2">
                    {((popupData.item as POI).taxonomies || []).map((tax) => {
                      const taxonomy = getTaxonomyById(tax)
                      return taxonomy ? (
                        <Badge key={taxonomy.id} variant="outline" className="text-xs">
                          {taxonomy.name}
                        </Badge>
                      ) : null
                    })}
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {(popupData.item as POI).description}
                    </p>
                  </div>
                )}

                <div className="flex gap-2 mt-3">
                  <Button 
                    size="sm" 
                    className="text-xs flex-1"
                    onClick={() => {
                      if (popupData.itemType === 'place') {
                        onPlaceSelect?.(popupData.item as Place)
                      } else {
                        onPOISelect?.(popupData.item as POI)
                      }
                      setPopupData(null)
                    }}
                  >
                    View Details
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs">
                    <DirectionsIcon size={12} />
                  </Button>
                </div>
              </div>
            </Popup>
          )}
        </Map>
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
    </div>
  )
}