import { useState, useEffect, useMemo, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import { 
  MagnifyingGlass, 
  Funnel, 
  MapTrifold,
  X,
  Crosshair
} from '@phosphor-icons/react'
import ResultRow from '@/components/ResultRow'
import LocationRow from '@/components/LocationRow'
import ContentTypeToggle from '@/components/ContentTypeToggle'
import LocationPermissionPrompt from '@/components/LocationPermissionPrompt'
import { searchAll, getPOIsByTaxonomy, getTaxonomyById, getPlacesByDesignation, getDesignationById, applyFiltersToSearchResults, searchLocations, type Place, type POI, type Taxonomy, type Designation, type Location } from '@/lib/data'
import { countActiveFilters, hasActiveFilters, getLocationName, calculateDistance } from '@/lib/utils'
import { type FilterOptions } from '@/components/screens/FiltersScreen'

interface FavoritesState {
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

interface SearchScreenProps {
  onPlaceSelect?: (place: Place) => void
  onPOISelect?: (poi: POI) => void
  onLocationSelect?: (location: Location) => void
  onClearSelectedLocation?: () => void
  onUseCurrentLocation?: () => void
  taxonomyFilter?: string // Added for taxonomy-based search
  designationFilter?: string // Added for designation-based search
  userLocation?: { latitude: number, longitude: number } | null
  selectedUserLocation?: Location | null // For display purposes
  hasExplicitlyClearedLocation?: boolean // Track if user explicitly cleared location
  locationLoading?: boolean
  locationError?: any
  hasLocation?: boolean
  permissionState?: string
  shouldShowPrompt?: boolean
  requestPermission?: () => void
  searchResults: { places: Place[], pois: POI[] }
  setSearchResults: (results: { places: Place[], pois: POI[] }) => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  searchViewMode: 'list' | 'map'
  setSearchViewMode: (mode: 'list' | 'map') => void
  searchFilters: FilterOptions
  setSearchFilters: (filters: FilterOptions) => void
  contentType: 'pois' | 'places' | 'both'
  setContentType: (type: 'pois' | 'places' | 'both') => void
  onShowFilters: () => void
  onClearTaxonomyFilter: () => void
  onClearDesignationFilter: () => void
  favoritesState: FavoritesState
}

export default function SearchScreen({ 
  onPlaceSelect, 
  onPOISelect,
  onLocationSelect,
  onClearSelectedLocation,
  onUseCurrentLocation,
  taxonomyFilter, 
  designationFilter,
  userLocation,
  selectedUserLocation,
  hasExplicitlyClearedLocation = false,
  locationLoading = false,
  locationError,
  hasLocation = false,
  permissionState = 'prompt',
  shouldShowPrompt = false,
  requestPermission,
  searchResults,
  setSearchResults,
  searchQuery,
  setSearchQuery,
  searchViewMode,
  setSearchViewMode,
  searchFilters,
  setSearchFilters,
  contentType,
  setContentType,
  onShowFilters,
  onClearTaxonomyFilter,
  onClearDesignationFilter,
  favoritesState
}: SearchScreenProps) {
  const [recentSearches] = useKV<string[]>('recentSearches', [
    'Springs near Gainesville',
    'Easy hiking trails',
    'Dog-friendly parks'
  ])
  const [activeTaxonomy, setActiveTaxonomy] = useState<Taxonomy | null>(null)
  const [activeDesignation, setActiveDesignation] = useState<Designation | null>(null)
  const [showLocationPrompt, setShowLocationPrompt] = useState(false)
  const [locationResults, setLocationResults] = useState<Location[]>([])
  const hasLoadedLocationResults = useRef(false)
  
  // Search locations when query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      const locations = searchLocations(searchQuery)
      setLocationResults(locations)
    } else {
      setLocationResults([])
    }
  }, [searchQuery])

  // Show location prompt when switching to map view ONLY if never prompted and no location data
  useEffect(() => {
    if (searchViewMode === 'map' && shouldShowPrompt && !hasLocation && permissionState === 'prompt') {
      setShowLocationPrompt(true)
    }
  }, [searchViewMode, shouldShowPrompt, hasLocation, permissionState])

  // Handle taxonomy filtering on mount or when taxonomyFilter changes
  useEffect(() => {
    if (taxonomyFilter) {
      const taxonomy = getTaxonomyById(taxonomyFilter)
      if (taxonomy) {
        setActiveTaxonomy(taxonomy)
        setActiveDesignation(null) // Clear designation filter
        const poisByTaxonomy = getPOIsByTaxonomy(taxonomyFilter)
        setSearchResults({ places: [], pois: poisByTaxonomy })
        // Don't set search query - keep search bar empty when navigating from home cards
      }
    } else {
      setActiveTaxonomy(null)
    }
  }, [taxonomyFilter])

  // Handle designation filtering on mount or when designationFilter changes
  useEffect(() => {
    if (designationFilter) {
      const designation = getDesignationById(designationFilter)
      if (designation) {
        setActiveDesignation(designation)
        setActiveTaxonomy(null) // Clear taxonomy filter
        const placesByDesignation = getPlacesByDesignation(designationFilter)
        setSearchResults({ places: placesByDesignation, pois: [] })
        // Don't set search query - keep search bar empty when navigating from home cards
      }
    } else {
      setActiveDesignation(null)
    }
  }, [designationFilter])

  // Re-run search when navigating back with existing search query but no results
  useEffect(() => {
    // Only run search if we have a query but no results, and no active taxonomy/designation filters
    if (searchQuery.trim() && 
        searchResults.places.length === 0 && 
        searchResults.pois.length === 0 &&
        !taxonomyFilter && 
        !designationFilter) {
      console.log('Re-running search for query:', searchQuery)
      const results = searchAll(searchQuery)
      console.log('Search results:', results)
      setSearchResults(results)
    }
  }, [searchQuery, taxonomyFilter, designationFilter])

  // Show all results when a location is available (either selected or current) but no other search criteria
  useEffect(() => {
    const hasLocationAvailable = (selectedUserLocation && !hasExplicitlyClearedLocation) || 
                                 (userLocation && hasLocation && !hasExplicitlyClearedLocation)
    
    if (hasLocationAvailable && 
        !searchQuery.trim() && 
        !taxonomyFilter && 
        !designationFilter &&
        !hasActiveFilters(searchFilters) &&
        searchResults.places.length === 0 && 
        searchResults.pois.length === 0 &&
        !hasLoadedLocationResults.current) {
      const locationName = selectedUserLocation 
        ? selectedUserLocation.name 
        : (userLocation && hasLocation) 
          ? getLocationName(userLocation.latitude, userLocation.longitude)
          : 'current location'
      console.log('Loading all results for location:', locationName)
      const results = searchAll('')
      setSearchResults(results)
      hasLoadedLocationResults.current = true
    }
    
    // Reset the flag when location is cleared or changed
    if (!hasLocationAvailable || searchQuery.trim() || taxonomyFilter || designationFilter || hasActiveFilters(searchFilters)) {
      hasLoadedLocationResults.current = false
    }
  }, [selectedUserLocation, userLocation, hasLocation, hasExplicitlyClearedLocation, searchQuery, taxonomyFilter, designationFilter, searchFilters])

  // Check for stale taxonomy/designation states and clear them if they don't match the filters
  useEffect(() => {
    if (!taxonomyFilter && activeTaxonomy) {
      console.log('Clearing stale taxonomy filter')
      setActiveTaxonomy(null)
    }
    if (!designationFilter && activeDesignation) {
      console.log('Clearing stale designation filter') 
      setActiveDesignation(null)
    }
  }, [taxonomyFilter, designationFilter, activeTaxonomy, activeDesignation])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    // Clear filters when doing a regular search
    setActiveTaxonomy(null)
    setActiveDesignation(null)
    if (query.trim()) {
      const results = searchAll(query)
      setSearchResults(results)
    } else {
      setSearchResults({ places: [], pois: [] })
    }
  }

  const totalResults = searchResults.places.length + searchResults.pois.length
  
  // Calculate distances for all places and POIs if we have a location
  const resultsWithDistances = useMemo(() => {
    if (!userLocation) {
      return searchResults
    }
    
    const placesWithDistances = searchResults.places.map(place => ({
      ...place,
      calculatedDistance: calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        place.lat,
        place.lon
      )
    }))
    
    const poisWithDistances = searchResults.pois.map(poi => ({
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
  }, [searchResults, userLocation])
  
  // Apply filters to search results
  const unfilteredResults = {
    places: contentType === 'pois' ? [] : resultsWithDistances.places,
    pois: contentType === 'places' ? [] : resultsWithDistances.pois
  }
  
  // If we have active filters but no search results, use all data to filter from
  const baseResults = (resultsWithDistances.places.length === 0 && resultsWithDistances.pois.length === 0 && hasActiveFilters(searchFilters)) 
    ? (() => {
        const allData = searchAll('') // Get all data when applying filters without search
        if (!userLocation) {
          return allData
        }
        // Calculate distances for all data
        return {
          places: allData.places.map(place => ({
            ...place,
            calculatedDistance: calculateDistance(
              userLocation.latitude,
              userLocation.longitude,
              place.lat,
              place.lon
            )
          })),
          pois: allData.pois.map(poi => ({
            ...poi,
            calculatedDistance: calculateDistance(
              userLocation.latitude,
              userLocation.longitude,
              poi.lat,
              poi.lon
            )
          }))
        }
      })()
    : resultsWithDistances
  
  const baseFilteredResults = {
    places: contentType === 'pois' ? [] : baseResults.places,
    pois: contentType === 'places' ? [] : baseResults.pois
  }
  
  // Apply additional filters (rating, activities, etc.)
  const filteredResults = applyFiltersToSearchResults(
    baseFilteredResults, 
    searchFilters, 
    favoritesState.favoritePlaces, 
    favoritesState.favoritePOIs,
    favoritesState.discoveredPlaces,
    favoritesState.discoveredPOIs,
    favoritesState.savedPlaces,
    favoritesState.savedPOIs,
    userLocation
  )
  
  const filteredTotalResults = filteredResults.places.length + filteredResults.pois.length
  
  // Get active filters count
  const activeFiltersCount = countActiveFilters(searchFilters)
  const filtersActive = hasActiveFilters(searchFilters)

  // Clear all filters
  const clearAllFilters = () => {
    // Clear regular search filters while preserving travel values
    setSearchFilters((current) => ({
      activities: [],
      amenities: [],
      designations: [],
      poiTypes: [],
      rating: null,
      accessibility: [],
      travel: {
        enabled: false,
        distanceMode: current.travel?.distanceMode || 'distance',
        distance: current.travel?.distance || 25,
        driveTimeHours: current.travel?.driveTimeHours || 0.5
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
    
    // Clear taxonomy and designation filters from app level
    onClearTaxonomyFilter()
    onClearDesignationFilter()
    
    // Clear search results when clearing filters to return to empty state
    setSearchResults({ places: [], pois: [] })
  }

  return (
    <>
      <div className="flex flex-col h-full">
      {/* Search Header */}
      <div className="p-2 bg-card border-b border-border">
        <div className="flex gap-2 mb-2">
          <div className="relative flex-1">
            <MagnifyingGlass 
              size={18} 
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" 
            />
            <Input
              placeholder="search locations, places, points of interest..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10 pr-10 h-9"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSearch('')}
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-muted/50"
              >
                <X size={14} className="text-muted-foreground" />
              </Button>
            )}
          </div>
          <div className="relative">
            <Button 
              variant="outline" 
              size="icon"
              onClick={onShowFilters}
              className={`h-9 w-9 relative ${filtersActive ? 'border-primary text-primary' : ''}`}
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
        </div>

        {/* View Toggle and Content Type */}
        <div className="flex gap-2 items-center">
          {/* Only show map button when in list view */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSearchViewMode('map')}
            className="flex items-center gap-2"
          >
            <MapTrifold size={16} />
            Map
          </Button>
          
          <ContentTypeToggle
            value={contentType}
            onChange={setContentType}
          />
        </div>

        {/* Active Filters Indicator */}
        {filtersActive && (
          <div className="mt-2 flex flex-wrap gap-1">
            {searchFilters.activities.map(activity => (
              <Badge key={activity} variant="secondary" className="text-xs capitalize">
                {activity}
              </Badge>
            ))}
            {searchFilters.amenities.map(amenity => (
              <Badge key={amenity} variant="secondary" className="text-xs">
                {amenity.replace('-', ' ')}
              </Badge>
            ))}
            {searchFilters.designations.map(designation => (
              <Badge key={designation} variant="secondary" className="text-xs">
                {designation.replace('_', ' ')}
              </Badge>
            ))}
            {searchFilters.poiTypes.map(poiType => (
              <Badge key={poiType} variant="secondary" className="text-xs">
                {poiType.replace('_', ' ')}
              </Badge>
            ))}
            {searchFilters.rating && (
              <Badge variant="secondary" className="text-xs">
                {searchFilters.rating}+ stars
              </Badge>
            )}
            {searchFilters.accessibility.map(access => (
              <Badge key={access} variant="secondary" className="text-xs">
                {access.replace('-', ' ')}
              </Badge>
            ))}
            {searchFilters.travel?.enabled && (
              <Badge variant="secondary" className="text-xs">
                {searchFilters.travel.distanceMode === 'distance' 
                  ? `Within ${searchFilters.travel.distance}mi`
                  : `Within ${searchFilters.travel.driveTimeHours}h`
                }
              </Badge>
            )}
            {searchFilters.other.petFriendly && (
              <Badge variant="secondary" className="text-xs">Pet Friendly</Badge>
            )}
            {searchFilters.other.freeEntry && (
              <Badge variant="secondary" className="text-xs">Free Entry</Badge>
            )}
            {searchFilters.other.familyFriendly && (
              <Badge variant="secondary" className="text-xs">Family Friendly</Badge>
            )}
            {searchFilters.other.favorites && (
              <Badge variant="secondary" className="text-xs">Favorites</Badge>
            )}
            {searchFilters.other.undiscovered && (
              <Badge variant="secondary" className="text-xs">Undiscovered</Badge>
            )}
            {searchFilters.other.discovered && (
              <Badge variant="secondary" className="text-xs">Discovered</Badge>
            )}
            {searchFilters.other.saved && (
              <Badge variant="secondary" className="text-xs">Saved</Badge>
            )}
            {searchFilters.other.savedAndDiscovered && (
              <Badge variant="secondary" className="text-xs">Saved & Discovered</Badge>
            )}
          </div>
        )}
      </div>

      {/* User Location Display - always show location section to allow clearing */}
      <div className="px-3 py-2 bg-muted/50 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center min-w-0 flex-1">
            <span className="text-sm text-muted-foreground">
              {searchFilters.travel?.enabled 
                ? (searchFilters.travel.distanceMode === 'distance'
                    ? `Within ${searchFilters.travel.distance} miles of:`
                    : `Within ${searchFilters.travel.driveTimeHours} hrs of:`)
                : 'Within 100 miles of:'
              }
            </span>
            <span className="text-sm text-muted-foreground ml-1 truncate">
              {selectedUserLocation 
                ? `${selectedUserLocation.name}, ${selectedUserLocation.state}` 
                : hasExplicitlyClearedLocation
                  ? 'None'
                  : (userLocation && hasLocation) 
                    ? getLocationName(userLocation.latitude, userLocation.longitude)
                    : 'None'
              }
            </span>
          </div>
          <div className="flex items-center gap-1 ml-2 flex-shrink-0">
            {/* Clear selected location button - show when there's a manually selected location OR when using geolocation */}
            {(selectedUserLocation || (userLocation && hasLocation && !hasExplicitlyClearedLocation)) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  // Always clear to blank state, not fallback to device location
                  onClearSelectedLocation?.()
                }}
                className="h-6 w-6 p-0 hover:bg-muted"
                title="Clear selected location"
              >
                <X size={12} className="text-muted-foreground" />
              </Button>
            )}
            
            {/* Use current location button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onUseCurrentLocation}
                  className="h-6 w-6 p-0 hover:bg-muted"
                  disabled={!hasLocation}
                >
                  <Crosshair size={16} className={hasLocation ? "text-muted-foreground" : "text-muted-foreground/50"} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Use current location
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* Content - Only show list view content, map is handled at app level */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {searchViewMode === 'list' && (
          <div className="flex-1 overflow-auto">
            {/* Show results if we have search query, filters, taxonomy/designation filters, or any location available */}
            {(searchQuery || activeTaxonomy || activeDesignation || hasActiveFilters(searchFilters) || 
              (selectedUserLocation && !hasExplicitlyClearedLocation) ||
              (userLocation && hasLocation && !hasExplicitlyClearedLocation)) ? (
              <div className="p-3">
              {filteredTotalResults > 0 || locationResults.length > 0 ? (
                <>
                  <p className="text-sm text-muted-foreground mb-3">
                    {activeTaxonomy ? (
                      <>Found {filteredTotalResults} {activeTaxonomy.name.toLowerCase()}</>
                    ) : activeDesignation ? (
                      <>Found {filteredTotalResults} {activeDesignation.name.toLowerCase()} places</>
                    ) : searchQuery ? (
                      <>Found {filteredTotalResults + locationResults.length} results for "{searchQuery}"</>
                    ) : (
                      <>Found {filteredTotalResults} results</>
                    )}
                  </p>
                  
                  {/* Location Results */}
                  {locationResults.length > 0 && (
                    <div className="mb-6">
                      <h3 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted-foreground">
                        Locations ({locationResults.length})
                      </h3>
                      <div className="space-y-0">
                        {locationResults.map((location, index) => (
                          <div key={location.id} className={index % 2 === 0 ? "bg-muted/30" : "bg-background"}>
                            <LocationRow
                              location={location}
                              onSelect={() => {
                                // Clear search query when location is selected
                                setSearchQuery('')
                                onLocationSelect?.(location)
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Combined Results List */}
                  {filteredTotalResults > 0 && (
                    <div>
                      <h3 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted-foreground">
                        Places and Points of Interest ({filteredTotalResults})
                      </h3>
                      <div className="space-y-0">
                        {/* Places first */}
                        {filteredResults.places.map((place, index) => (
                          <div key={`place-${place.id}`} className={index % 2 === 0 ? "bg-muted/30" : "bg-background"}>
                            <ResultRow
                              item={place}
                              type="place"
                              onSelect={() => onPlaceSelect?.(place)}
                              favoritesState={favoritesState}
                            />
                          </div>
                        ))}
                        {/* Then POIs */}
                        {filteredResults.pois.map((poi, index) => (
                          <div key={`poi-${poi.id}`} className={(filteredResults.places.length + index) % 2 === 0 ? "bg-muted/30" : "bg-background"}>
                            <ResultRow
                              item={poi}
                              type="poi"
                              onSelect={() => onPOISelect?.(poi)}
                              favoritesState={favoritesState}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8">
                  <MagnifyingGlass size={48} className="mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold mb-2">No results found</h3>
                  <p className="text-sm text-muted-foreground">
                    {activeTaxonomy ? (
                      <>No {activeTaxonomy.name.toLowerCase()} found</>
                    ) : activeDesignation ? (
                      <>No {activeDesignation.name.toLowerCase()} places found</>
                    ) : searchQuery ? (
                      <>No results for "{searchQuery}"</>
                    ) : (
                      <>Try adjusting your search or filters</>
                    )}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-3">
              {/* Recent Searches */}
              <section className="mb-4">
                <h3 className="font-semibold mb-2">Recent Searches</h3>
                <div className="space-y-2">
                  {recentSearches.map((search, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      className="w-full justify-start text-left h-auto p-3"
                      onClick={() => handleSearch(search)}
                    >
                      <MagnifyingGlass size={16} className="mr-3 text-muted-foreground" />
                      {search}
                    </Button>
                  ))}
                </div>
              </section>

              {/* Popular Searches */}
              <section>
                <h3 className="font-semibold mb-3">Popular This Week</h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Springs',
                    'Free',
                    'Swimming holes',
                    'Dog parks',
                    'Birding spots'
                  ].map((tag) => (
                    <Badge 
                      key={tag} 
                      variant="secondary" 
                      className="cursor-pointer hover:bg-secondary/80"
                      onClick={() => handleSearch(tag)}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      )}
      </div>

    </div>

      {/* Location Permission Prompt */}
      <LocationPermissionPrompt
        isOpen={showLocationPrompt}
        onClose={() => setShowLocationPrompt(false)}
        onEnableLocation={() => {
          requestPermission?.()
          setShowLocationPrompt(false)
        }}
        permissionState={permissionState}
        error={locationError}
      />
    </>
  )
}