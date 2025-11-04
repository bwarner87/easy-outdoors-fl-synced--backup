import { useState, useMemo, useRef, useCallback, useEffect } from 'react'
import { Map, Marker, Popup, NavigationControl } from 'react-map-gl/maplibre'
import 'maplibre-gl/dist/maplibre-gl.css'
import Supercluster from 'supercluster'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import ContentTypeToggle from '@/components/ContentTypeToggle'
import SavedDiscoveredButton from '@/components/SavedDiscoveredButton'
import { useDragToScroll } from '@/hooks/useDragToScroll'
import { useSavedDiscovered } from '@/hooks/useSavedDiscovered'
import { 
  NavigationArrow as DirectionsIcon,
  X,
  NavigationArrow,
  ArrowLeft,
  Funnel,
  City,
  ListDashes,
  MapPin,
  MapPinLine,
  Star,
  Heart,
  Park,
  PersonSimpleHike,
  EyeSlash,
  Eye
} from '@phosphor-icons/react'
import { samplePlaces, samplePOIs, getTaxonomyById, getDesignationNames, applyFiltersToSearchResults, type Place, type POI } from '@/lib/data'
import { countActiveFilters, hasActiveFilters, calculateDistance } from '@/lib/utils'
import { type FilterOptions } from '@/components/screens/FiltersScreen'
import cardImagePlaceholder from '@/assets/images/card_image_placeholder.jpg'

interface FavoritesState {
  favoritePlaces: string[]
  favoritePOIs: string[]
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

interface SearchMapViewProps {
  searchResults: { places: Place[], pois: POI[] }
  searchQuery: string
  onPlaceSelect?: (place: Place) => void
  onPOISelect?: (poi: POI) => void
  userLocation?: { latitude: number, longitude: number } | null
  deviceLocation?: { latitude: number, longitude: number } | null
  selectedUserLocation?: { name: string, longitude: number, latitude: number } | null
  locationLoading?: boolean
  locationError?: any
  hasLocation?: boolean
  onCenterOnLocation?: () => void
  onBackToList?: () => void
  onShowFilters?: () => void
  searchFilters?: FilterOptions
  setSearchFilters?: (filters: FilterOptions) => void
  contentType?: 'pois' | 'places' | 'both'
  setContentType?: (type: 'pois' | 'places' | 'both') => void
  onClearTaxonomyFilter?: () => void
  onClearDesignationFilter?: () => void
  visible?: boolean
  favoritesState: FavoritesState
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

export default function SearchMapView({ 
  searchResults, 
  searchQuery, 
  onPlaceSelect, 
  onPOISelect, 
  userLocation, 
  deviceLocation,
  selectedUserLocation,
  locationLoading = false, 
  locationError, 
  hasLocation = false,
  onCenterOnLocation,
  onBackToList,
  onShowFilters,
  searchFilters,
  setSearchFilters,
  contentType = 'both',
  setContentType,
  onClearTaxonomyFilter,
  onClearDesignationFilter,
  visible = true,
  favoritesState
}: SearchMapViewProps) {
  const mapRef = useRef<any>(null)
  const [viewState, setViewState] = useState({
    longitude: -82.3248,
    latitude: 29.6516,
    zoom: 9
  })
  const [popupData, setPopupData] = useState<PopupData | null>(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [selectedItem, setSelectedItem] = useState<{ item: Place | POI, itemType: 'place' | 'poi' } | null>(null)
  const [showBottomCards, setShowBottomCards] = useState(true)
  
  // Add drag-to-scroll functionality for the horizontal card list
  const dragProps = useDragToScroll()
  
  // Hook for saved/discovered state management
  const { cyclePlaceState, cyclePOIState } = useSavedDiscovered(favoritesState)
  
  // Track when we need to center on search results
  const [lastCenteredResultsId, setLastCenteredResultsId] = useState<string | null>(null)
  
  // Clear selected item when view state changes significantly (e.g., zooming/panning away)
  useEffect(() => {
    // Optional: Clear selection when user moves map significantly
    // This provides a clean UX when user navigates away from selected area
  }, [viewState])

  // Scroll to selected card when marker is clicked
  useEffect(() => {
    if (selectedItem && showBottomCards) {
      const cardElement = document.getElementById(`card-${selectedItem.itemType}-${selectedItem.item.id}`)
      if (cardElement) {
        cardElement.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'nearest', 
          inline: 'center' 
        })
      }
    }
  }, [selectedItem, showBottomCards])
  
  useEffect(() => {
    // Always center when becoming visible and we have search results
    if (!visible) return
    
    const isSinglePlace = searchResults.places.length === 1 && searchResults.pois.length === 0
    const isSinglePOI = searchResults.pois.length === 1 && searchResults.places.length === 0
    
    if (isSinglePlace) {
      const place = searchResults.places[0]
      const currentResultsId = `place-${place.id}`
      
      // Always center when visible, regardless of whether we've centered before
      setViewState({
        longitude: place.lon,
        latitude: place.lat,
        zoom: 14 // Zoom in closer for single place view
      })
      setLastCenteredResultsId(currentResultsId)
    } else if (isSinglePOI) {
      const poi = searchResults.pois[0]
      const currentResultsId = `poi-${poi.id}`
      
      // Always center when visible, regardless of whether we've centered before
      setViewState({
        longitude: poi.lon,
        latitude: poi.lat,
        zoom: 15 // Zoom in even closer for single POI view
      })
      setLastCenteredResultsId(currentResultsId)
    } else if (searchResults.places.length > 0 || searchResults.pois.length > 0) {
      // For multiple results, fit bounds to show all results
      const allItems = [...searchResults.places, ...searchResults.pois]
      if (allItems.length > 1) {
        const lngs = allItems.map(item => item.lon)
        const lats = allItems.map(item => item.lat)
        const minLng = Math.min(...lngs)
        const maxLng = Math.max(...lngs)
        const minLat = Math.min(...lats)
        const maxLat = Math.max(...lats)
        
        // Calculate center and appropriate zoom
        const centerLng = (minLng + maxLng) / 2
        const centerLat = (minLat + maxLat) / 2
        
        // Simple zoom calculation based on bounds
        const lngDiff = maxLng - minLng
        const latDiff = maxLat - minLat
        const maxDiff = Math.max(lngDiff, latDiff)
        
        let zoom = 10
        if (maxDiff < 0.01) zoom = 14
        else if (maxDiff < 0.05) zoom = 12
        else if (maxDiff < 0.1) zoom = 11
        else if (maxDiff < 0.5) zoom = 9
        else zoom = 8
        
        setViewState({
          longitude: centerLng,
          latitude: centerLat,
          zoom: zoom
        })
        setLastCenteredResultsId(`multi-${allItems.length}`)
      }
    }
  }, [visible, searchResults.places, searchResults.pois])
  
  // Center map on selected location when navigating to map view, but only if no specific results to show
  useEffect(() => {
    if (visible && selectedUserLocation && 
        searchResults.places.length === 0 && searchResults.pois.length === 0) {
      setViewState(prev => ({
        ...prev,
        longitude: selectedUserLocation.longitude,
        latitude: selectedUserLocation.latitude,
        zoom: 12 // Good zoom level for city view
      }))
    }
  }, [visible, selectedUserLocation, searchResults.places.length, searchResults.pois.length])
  
  // Import searchAll function for consistent filtering logic
  const searchAll = (query: string) => {
    const places = query ? samplePlaces.filter(place => 
      place.name.toLowerCase().includes(query.toLowerCase()) ||
      place.description.toLowerCase().includes(query.toLowerCase())
    ) : samplePlaces
    
    const pois = query ? samplePOIs.filter(poi => 
      poi.name.toLowerCase().includes(query.toLowerCase()) ||
      poi.description.toLowerCase().includes(query.toLowerCase())
    ) : samplePOIs
    
    return { places, pois }
  }

  // Apply same logic as SearchScreen for consistent filtering
  const hasResults = searchResults.places.length > 0 || searchResults.pois.length > 0
  
  // If we have active filters but no search results, use all data to filter from
  const hasActiveFiltersState = hasActiveFilters(searchFilters || {
    activities: [],
    amenities: [],
    designations: [],
    poiTypes: [],
    rating: null,
    accessibility: [],
    travel: {
      enabled: false,
      distanceMode: 'distance',
      distance: 25,
      driveTimeHours: 0,
      driveTimeMinutes: 30
    },
    other: {
      petFriendly: false,
      freeEntry: false,
      familyFriendly: false,
      favorites: false,
      undiscovered: false,
      discovered: false,
      saved: false,
      savedAndDiscovered: false
    }
  })
  
  const baseResults = (!hasResults && hasActiveFiltersState)
    ? searchAll('') // Get all data when applying filters without search
    : hasResults 
      ? searchResults 
      : { places: samplePlaces.slice(0, 5), pois: samplePOIs.slice(0, 5) } // Default sample data
  
  const baseFilteredResults = {
    places: contentType === 'pois' ? [] : baseResults.places,
    pois: contentType === 'places' ? [] : baseResults.pois
  }
  
  // Calculate distances for all places and POIs before filtering
  const resultsWithDistances = useMemo(() => {
    if (!userLocation) {
      return baseFilteredResults
    }
    
    const placesWithDistances = baseFilteredResults.places.map(place => ({
      ...place,
      calculatedDistance: calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        place.lat,
        place.lon
      )
    }))
    
    const poisWithDistances = baseFilteredResults.pois.map(poi => ({
      ...poi,
      calculatedDistance: calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        poi.lat,
        poi.lon
      )
    }))
    
    return {
      places: placesWithDistances,
      pois: poisWithDistances
    }
  }, [baseFilteredResults, userLocation])
  
  const filteredData = applyFiltersToSearchResults(
    resultsWithDistances, 
    searchFilters || {}, 
    favoritesState.favoritePlaces, 
    favoritesState.favoritePOIs,
    favoritesState.discoveredPlaces,
    favoritesState.discoveredPOIs,
    favoritesState.savedPlaces,
    favoritesState.savedPOIs,
    userLocation
  )
  
  // Get filtered results for display
  const placesToShow = filteredData.places
  const poisToShow = filteredData.pois

  // Create unified cluster instance for both places and POIs - memoized for performance
  const unifiedCluster = useMemo(() => {
    try {
      const cluster = new Supercluster({
        radius: 40,
        maxZoom: 16,
        minZoom: 3,
        minPoints: 2,
        map: (props) => ({
          placeCount: props.itemType === 'place' ? 1 : 0,
          poiCount: props.itemType === 'poi' ? 1 : 0
        }),
        reduce: (accumulated, props) => {
          accumulated.placeCount += props.placeCount
          accumulated.poiCount += props.poiCount
        }
      })

      const placeFeatures: ClusterFeature[] = placesToShow.map(place => ({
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

      const poiFeatures: ClusterFeature[] = poisToShow.map(poi => ({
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

      const allFeatures = [...placeFeatures, ...poiFeatures]
      
      if (allFeatures.length > 0) {
        cluster.load(allFeatures)
      }
      return cluster
    } catch (error) {
      console.warn('Error creating unified clusters:', error)
      return new Supercluster()
    }
  }, [placesToShow, poisToShow]) // Only recalculate when data changes

  // Get visible clusters and markers for current viewport - debounced for performance
  const visibleItems = useMemo(() => {
    if (!mapRef.current || !mapLoaded || !unifiedCluster) return []
    
    try {
      const bounds = mapRef.current.getBounds()
      if (!bounds) return []

      const clusters = unifiedCluster.getClusters(
        [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()],
        Math.floor(viewState.zoom)
      )
      return clusters || []
    } catch (error) {
      console.warn('Error getting unified clusters:', error)
      return []
    }
  }, [unifiedCluster, viewState.zoom, viewState.longitude, viewState.latitude, mapLoaded]) // Removed unnecessary dependencies

  const handleClusterClick = useCallback((clusterId: number, longitude: number, latitude: number) => {
    try {
      const expansionZoom = unifiedCluster.getClusterExpansionZoom(clusterId)
      
      setViewState(prev => ({
        ...prev,
        longitude,
        latitude,
        zoom: Math.min(expansionZoom, 16)
      }))
    } catch (error) {
      console.warn('Error expanding cluster:', error)
    }
  }, [unifiedCluster])

  const handleMarkerClick = useCallback((item: Place | POI, itemType: 'place' | 'poi') => {
    // Set selected item and close any popup
    setSelectedItem({ item, itemType })
    setPopupData(null)
  }, [])

  const handleCenterOnLocation = useCallback(() => {
    if (deviceLocation && onCenterOnLocation) {
      setViewState(prev => ({
        ...prev,
        longitude: deviceLocation.longitude,
        latitude: deviceLocation.latitude,
        zoom: Math.max(prev.zoom, 12)
      }))
      onCenterOnLocation()
    }
  }, [deviceLocation, onCenterOnLocation])

  // Get active filters count
  const activeFiltersCount = countActiveFilters(searchFilters || {
    activities: [],
    amenities: [],
    designations: [],
    poiTypes: [],
    rating: null,
    accessibility: [],
    other: {
      petFriendly: false,
      freeEntry: false,
      familyFriendly: false,
      favorites: false
    }
  })
  const filtersActive = hasActiveFilters(searchFilters || {
    activities: [],
    amenities: [],
    designations: [],
    poiTypes: [],
    rating: null,
    accessibility: [],
    other: {
      petFriendly: false,
      freeEntry: false,
      familyFriendly: false,
      favorites: false
    }
  })

  // Clear all filters
  const clearAllFilters = () => {
    if (setSearchFilters) {
      setSearchFilters((current) => ({
        activities: [],
        amenities: [],
        designations: [],
        poiTypes: [],
        rating: null,
        accessibility: [],
        travel: {
          enabled: false,
          distanceMode: current?.travel?.distanceMode || 'distance',
          distance: current?.travel?.distance || 25,
          driveTimeHours: current?.travel?.driveTimeHours || 0,
          driveTimeMinutes: current?.travel?.driveTimeMinutes || 30
        },
        other: {
          petFriendly: false,
          freeEntry: false,
          familyFriendly: false,
          favorites: false,
          undiscovered: false,
          discovered: false,
          saved: false,
          savedAndDiscovered: false
        }
      }))
    }
    
    // Clear taxonomy and designation filters from app level
    if (onClearTaxonomyFilter) onClearTaxonomyFilter()
    if (onClearDesignationFilter) onClearDesignationFilter()
  }

  const renderMarker = (feature: ClusterFeature, index: number) => {
    const [longitude, latitude] = feature.geometry.coordinates
    const { cluster, cluster_id, point_count, item, placeCount, poiCount } = feature.properties

    if (cluster && cluster_id !== undefined && point_count !== undefined) {
      // Determine cluster type and styling based on composition
      let clusterColor = ''
      let clusterSize = Math.max(30, Math.min(50, 20 + Math.log(point_count) * 8))
      
      if (placeCount && poiCount) {
        // Mixed cluster - black
        clusterColor = 'bg-black text-white'
      } else if (placeCount && !poiCount) {
        // Places only - primary color (green)
        clusterColor = 'bg-primary text-primary-foreground'
      } else if (poiCount && !placeCount) {
        // POIs only - lime green color to match individual POI markers
        clusterColor = 'text-white'
        clusterSize = Math.max(26, Math.min(46, 18 + Math.log(point_count) * 6))
      }

      return (
        <Marker
          key={`cluster-${cluster_id}`}
          longitude={longitude}
          latitude={latitude}
        >
          <div 
            className={`cursor-pointer flex items-center justify-center rounded-full border-2 border-white shadow-lg font-bold ${clusterColor}`}
            style={{
              width: clusterSize,
              height: clusterSize,
              backgroundColor: poiCount && !placeCount ? '#66C800' : undefined
            }}
            onClick={() => handleClusterClick(cluster_id, longitude, latitude)}
          >
            {point_count}
          </div>
        </Marker>
      )
    } else if (item) {
      // Render individual marker based on type
      const itemType = feature.properties.itemType
      const isSelected = selectedItem?.item.id === item.id && selectedItem?.itemType === itemType
      
      if (itemType === 'place') {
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
                  fill={isSelected ? "#965716" : "#036939"} 
                  stroke="white" 
                  strokeWidth="2"
                />
                <circle cx="12" cy="9" r="2.5" fill="white" />
              </svg>
            </div>
          </Marker>
        )
      } else {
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
                <circle cx="8" cy="8" r="7" fill={isSelected ? "#965716" : "#66C800"} stroke="white" strokeWidth="2" />
                <circle cx="8" cy="8" r="3" fill="white" />
              </svg>
            </div>
          </Marker>
        )
      }
    }
    return null
  }

  return (
    <div 
      className="relative w-full h-full"
      style={{ display: visible ? 'block' : 'none' }}
    >
      {/* Map Container */}
      <div className="absolute inset-0 w-full h-full">
          <Map
            ref={mapRef}
            {...viewState}
            onMove={evt => setViewState(evt.viewState)}
            onLoad={() => setMapLoaded(true)}
            style={{ width: '100%', height: '100%' }}
            mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
            mapLib={import('maplibre-gl')}
            maxZoom={18}
            minZoom={6}
            attributionControl={false}
          >
          <NavigationControl position="bottom-right" />
          
          {/* User location marker - only render when stable - use deviceLocation for the blue dot */}
          {deviceLocation && !locationLoading && (
            <Marker
              longitude={deviceLocation.longitude}
              latitude={deviceLocation.latitude}
            >
              <div className="relative">
                <div 
                  className="w-4 h-4 rounded-full shadow-lg"
                  style={{ 
                    backgroundColor: '#0D3F5F',
                    animation: hasLocation ? 'pulse 2s infinite' : 'none'
                  }}
                />
                <div 
                  className="absolute inset-0 w-4 h-4 rounded-full animate-ping"
                  style={{ backgroundColor: '#0D3F5F', opacity: 0.3 }}
                />
              </div>
            </Marker>
          )}
          
          {/* Selected location marker - city icon when user has manually selected a location */}
          {selectedUserLocation && (
            <Marker
              longitude={selectedUserLocation.longitude}
              latitude={selectedUserLocation.latitude}
            >
              <div className="relative">
                <div 
                  className="w-6 h-6 rounded-full flex items-center justify-center shadow-lg"
                  style={{ 
                    backgroundColor: '#0D3F5F'
                  }}
                >
                  <City size={16} className="text-white" />
                </div>
              </div>
            </Marker>
          )}
          
          {/* Render unified clusters and individual markers */}
          {visibleItems && visibleItems.length > 0 && visibleItems
            .filter((feature): feature is ClusterFeature => 
              feature &&
              typeof feature === 'object' &&
              feature.type === 'Feature' &&
              feature.geometry &&
              Array.isArray(feature.geometry.coordinates) &&
              feature.properties &&
              typeof feature.properties.cluster === 'boolean'
            )
            .map((feature, index) => renderMarker(feature, index))}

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

      {/* Location Center Button, Filter Button, and Content Type Toggle */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <Button
          size="sm"
          onClick={handleCenterOnLocation}
          disabled={!deviceLocation || locationLoading}
          className="w-10 h-10 p-0 shadow-lg"
          style={{
            backgroundColor: deviceLocation && !locationLoading ? '#0D3F5F' : undefined,
            borderColor: deviceLocation && !locationLoading ? '#0D3F5F' : undefined,
            opacity: locationLoading ? 0.6 : 1
          }}
          title={
            locationLoading ? 'Getting your location...' :
            locationError ? 'Location unavailable' :
            hasLocation ? 'Center on your location' :
            'Location not available'
          }
        >
          <NavigationArrow 
            size={18} 
            className={
              deviceLocation && !locationLoading ? 'text-white' : ''
            }
            style={{
              animation: locationLoading ? 'spin 1s linear infinite' : 'none'
            }}
          />
        </Button>
        
        {/* Filter Button */}
        {onShowFilters && (
          <div className="relative">
            <Button
              size="sm"
              onClick={onShowFilters}
              className={`w-10 h-10 p-0 shadow-lg bg-background text-foreground hover:bg-muted relative ${filtersActive ? 'border-primary text-primary' : ''}`}
              title="Show filters"
            >
              <Funnel size={18} />
              {filtersActive && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold text-white leading-none">{activeFiltersCount}</span>
                </div>
              )}
            </Button>
            {filtersActive && (
              <div
                onClick={clearAllFilters}
                className="absolute -bottom-1 -right-1 w-4 h-4 bg-secondary hover:bg-secondary/80 rounded-full flex items-center justify-center cursor-pointer"
                title="Clear all filters"
              >
                <X size={10} className="text-white" />
              </div>
            )}
          </div>
        )}
        
        {/* Content Type Toggle - Vertical Layout */}
        {setContentType && (
          <ContentTypeToggle
            value={contentType}
            onChange={setContentType}
            className="shadow-lg"
            vertical={true}
          />
        )}
      </div>

      {/* Back Button */}
      {onBackToList && (
        <div className="absolute top-4 left-4 z-10">
          <Button
            size="sm"
            onClick={onBackToList}
            className="w-10 h-10 p-0 shadow-lg bg-background text-foreground hover:bg-muted"
            title="Back to list view"
          >
            <ListDashes size={18} />
          </Button>
        </div>
      )}

      {/* Bottom Card List */}
      {(placesToShow.length > 0 || poisToShow.length > 0) && showBottomCards && (
        <div className="absolute bottom-0 left-0 right-0 z-50">
          {/* Toggle Button */}
          <div className="flex justify-center pt-2 pb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowBottomCards(false)}
              className="h-8 w-8 p-0 bg-background/95 backdrop-blur-sm shadow-lg border border-border"
            >
              <EyeSlash size={16} />
            </Button>
          </div>
          
          {/* Horizontal Scrollable Card List */}
          <div className="px-3 pb-3">
            <div 
              className="flex gap-3 overflow-x-auto pb-2"
              {...dragProps}
            >
              {/* Place cards */}
              {placesToShow.map((place) => {
                const poiCount = place.pointsOfInterest?.length || 0
                const activityCount = place.activities?.length || 0
                const designationsCount = place.designations?.length || 0
                
                return (
                  <Card 
                    key={`place-${place.id}`}
                    id={`card-place-${place.id}`}
                    className={`cursor-pointer hover:shadow-md transition-shadow h-48 w-60 flex-shrink-0 overflow-hidden select-none p-0 ${
                      selectedItem?.item.id === place.id && selectedItem?.itemType === 'place' 
                        ? 'ring-2' 
                        : ''
                    }`}
                    style={{
                      borderColor: selectedItem?.item.id === place.id && selectedItem?.itemType === 'place' ? '#965716' : undefined
                    }}
                    onClick={() => {
                      setSelectedItem({ item: place, itemType: 'place' })
                      onPlaceSelect?.(place)
                    }}
                  >
                    <CardContent className="p-0 h-full flex flex-col relative">
                      {/* Image Section - Absolute positioned to start from very top */}
                      <div className="absolute top-0 left-0 right-0 bg-muted overflow-hidden" style={{ height: '50%' }}>
                        <img 
                          src={cardImagePlaceholder} 
                          alt={place.name}
                          className="w-full h-full object-cover block"
                          draggable={false}
                        />
                        {/* Overlay Icons - Favorite and Saved/Discovered flags */}
                        <div className="absolute top-2 right-2 flex gap-1" data-prevent-card-click="true">
                          <SavedDiscoveredButton
                            isSaved={favoritesState.isPlaceSaved(place.id)}
                            isDiscovered={favoritesState.isPlaceDiscovered(place.id)}
                            onToggle={() => cyclePlaceState(place.id)}
                            className="bg-white/80 hover:bg-white/90"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              favoritesState.togglePlaceFavorite(place.id)
                            }}
                            className="h-6 w-6 p-0 bg-white/80 hover:bg-white/90"
                          >
                            <Heart 
                              size={12} 
                              weight={favoritesState.isPlaceFavorite(place.id) ? 'fill' : 'regular'}
                              className={favoritesState.isPlaceFavorite(place.id) ? 'text-red-500' : 'text-muted-foreground'}
                            />
                          </Button>
                        </div>
                      </div>

                      {/* Content Section - positioned below image with top margin */}
                      <div className="px-3 pb-2 pt-1 flex flex-col justify-between overflow-hidden" style={{ marginTop: '40%', height: '50%' }}>
                        {/* Title - allow space for two lines */}
                        <h4 className="font-semibold text-sm leading-tight mb-2 line-clamp-2" style={{ minHeight: '1rem' }}>{place.name}</h4>

                        {/* Bottom Section */}
                        <div>
                          <div className="bg-background rounded p-2">
                            {/* Single row with counts and rating */}
                            <div className="flex items-center justify-between">
                              {/* Counts */}
                              <div className="flex gap-2 text-sm text-muted-foreground items-center">
                                <div className="flex items-center gap-1">
                                  <MapPin size={14} />
                                  <span>{poiCount}</span>
                                </div>
                                <span>|</span>
                                <div className="flex items-center gap-1">
                                  <Park size={14} />
                                  <span>{designationsCount}</span>
                                </div>
                                <span>|</span>
                                <div className="flex items-center gap-1">
                                  <PersonSimpleHike size={14} />
                                  <span>{activityCount}</span>
                                </div>
                              </div>
                              
                              {/* Rating - Right aligned */}
                              {place.rating && (
                                <div className="flex items-center gap-1">
                                  <Star size={14} className="fill-current text-yellow-500" />
                                  <span className="text-sm font-medium">{place.rating}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
              
              {/* POI cards */}
              {poisToShow.map((poi) => (
                <Card 
                  key={`poi-${poi.id}`}
                  id={`card-poi-${poi.id}`}
                  className={`cursor-pointer hover:shadow-md transition-shadow h-48 w-60 flex-shrink-0 overflow-hidden select-none p-0 ${
                    selectedItem?.item.id === poi.id && selectedItem?.itemType === 'poi' 
                      ? 'ring-2' 
                      : ''
                  }`}
                  style={{
                    borderColor: selectedItem?.item.id === poi.id && selectedItem?.itemType === 'poi' ? '#965716' : undefined
                  }}
                  onClick={() => {
                    setSelectedItem({ item: poi, itemType: 'poi' })
                    onPOISelect?.(poi)
                  }}
                >
                  <CardContent className="p-0 h-full flex flex-col relative">
                    {/* Image Section - Absolute positioned to start from very top */}
                    <div className="absolute top-0 left-0 right-0 bg-muted overflow-hidden" style={{ height: '50%' }}>
                      <img 
                        src={cardImagePlaceholder} 
                        alt={poi.name}
                        className="w-full h-full object-cover block"
                        draggable={false}
                      />
                      {/* Overlay Icons - Favorite and Saved/Discovered flags */}
                      <div className="absolute top-2 right-2 flex gap-1" data-prevent-card-click="true">
                        <SavedDiscoveredButton
                          isSaved={favoritesState.isPOISaved(poi.id)}
                          isDiscovered={favoritesState.isPOIDiscovered(poi.id)}
                          onToggle={() => cyclePOIState(poi.id)}
                          className="bg-white/80 hover:bg-white/90"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            favoritesState.togglePOIFavorite(poi.id)
                          }}
                          className="h-6 w-6 p-0 bg-white/80 hover:bg-white/90"
                        >
                          <Heart 
                            size={12} 
                            weight={favoritesState.isPOIFavorite(poi.id) ? 'fill' : 'regular'}
                            className={favoritesState.isPOIFavorite(poi.id) ? 'text-red-500' : 'text-muted-foreground'}
                          />
                        </Button>
                      </div>
                    </div>

                    {/* Content Section - positioned below image with top margin */}
                    <div className="px-3 pb-2 pt-1 flex flex-col justify-between overflow-hidden" style={{ marginTop: '40%', height: '50%' }}>
                      {/* Title - allow space for two lines */}
                      <h4 className="font-semibold text-sm leading-tight mb-2 line-clamp-2" style={{ minHeight: '1rem' }}>{poi.name}</h4>

                      {/* Bottom Section */}
                      <div>
                        <div className="bg-background rounded p-2">
                          {/* Single row with feature type and rating */}
                          <div className="flex items-center justify-between">
                            {/* Feature Type */}
                            <div className="text-sm text-muted-foreground line-clamp-1">
                              {poi.taxonomies?.map(taxId => {
                                const taxonomy = getTaxonomyById(taxId)
                                return taxonomy?.name
                              }).filter(Boolean).join(', ') || 'Feature'}
                            </div>
                            
                            {/* Rating - Right aligned */}
                            {poi.rating && (
                              <div className="flex items-center gap-1">
                                <Star size={14} className="fill-current text-yellow-500" />
                                <span className="text-sm font-medium">{poi.rating}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Show Bottom Cards Button - when cards are hidden */}
      {(placesToShow.length > 0 || poisToShow.length > 0) && !showBottomCards && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20">
          <Button
            size="sm"
            onClick={() => setShowBottomCards(true)}
            className="shadow-lg bg-background/95 backdrop-blur-sm border border-border text-foreground hover:bg-muted/95"
            title="Show results"
          >
            <Eye size={16} />
          </Button>
        </div>
      )}


    </div>
  )
}