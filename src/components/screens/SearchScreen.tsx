import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  MagnifyingGlass, 
  Funnel, 
  MapPin,
  X
} from '@phosphor-icons/react'
import PlaceCard from '@/components/PlaceCard'
import POICard from '@/components/POICard'
import ContentTypeToggle from '@/components/ContentTypeToggle'
import LocationPermissionPrompt from '@/components/LocationPermissionPrompt'
import { searchAll, getPOIsByTaxonomy, getTaxonomyById, getPlacesByDesignation, getDesignationById, applyFiltersToSearchResults, type Place, type POI, type Taxonomy, type Designation } from '@/lib/data'
import { countActiveFilters, hasActiveFilters } from '@/lib/utils'
import { type FilterOptions } from '@/components/screens/FiltersScreen'

interface FavoritesState {
  isPlaceFavorite: (placeId: string) => boolean
  isPOIFavorite: (poiId: string) => boolean
  togglePlaceFavorite: (placeId: string) => void
  togglePOIFavorite: (poiId: string) => void
}

interface SearchScreenProps {
  onPlaceSelect?: (place: Place) => void
  onPOISelect?: (poi: POI) => void
  taxonomyFilter?: string // Added for taxonomy-based search
  designationFilter?: string // Added for designation-based search
  userLocation?: { latitude: number, longitude: number } | null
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
  favoritesState: FavoritesState
}

export default function SearchScreen({ 
  onPlaceSelect, 
  onPOISelect, 
  taxonomyFilter, 
  designationFilter,
  userLocation,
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
  favoritesState
}: SearchScreenProps) {
  const [recentSearches] = useKV<string[]>('recentSearches', [
    'Springs near Gainesville',
    'Easy hiking trails',
    'Dog-friendly parks',
    'Waterfalls'
  ])
  const [activeTaxonomy, setActiveTaxonomy] = useState<Taxonomy | null>(null)
  const [activeDesignation, setActiveDesignation] = useState<Designation | null>(null)
  const [showLocationPrompt, setShowLocationPrompt] = useState(false)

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
    // Only run search if we have a query but no results, and no active filters
    if (searchQuery.trim() && 
        searchResults.places.length === 0 && 
        searchResults.pois.length === 0 &&
        !taxonomyFilter && 
        !designationFilter &&
        !hasActiveFilters(searchFilters)) {
      const results = searchAll(searchQuery)
      setSearchResults(results)
    }
  }, [searchQuery, searchResults.places.length, searchResults.pois.length, taxonomyFilter, designationFilter, searchFilters])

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
  
  // Apply filters to search results
  const unfilteredResults = {
    places: contentType === 'pois' ? [] : searchResults.places,
    pois: contentType === 'places' ? [] : searchResults.pois
  }
  
  // If we have active filters but no search results, use all data to filter from
  const baseResults = (searchResults.places.length === 0 && searchResults.pois.length === 0 && hasActiveFilters(searchFilters)) 
    ? searchAll('') // Get all data when applying filters without search
    : searchResults
  
  const baseFilteredResults = {
    places: contentType === 'pois' ? [] : baseResults.places,
    pois: contentType === 'places' ? [] : baseResults.pois
  }
  
  // Apply additional filters (rating, activities, etc.)
  const filteredResults = applyFiltersToSearchResults(
    baseFilteredResults, 
    searchFilters, 
    favoritesState.favoritePlaces, 
    favoritesState.favoritePOIs
  )
  
  const filteredTotalResults = filteredResults.places.length + filteredResults.pois.length
  
  // Get active filters count
  const activeFiltersCount = countActiveFilters(searchFilters)
  const filtersActive = hasActiveFilters(searchFilters)

  // Clear all filters
  const clearAllFilters = () => {
    setSearchFilters({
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
              placeholder="Search places, points of interest..."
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
            <MapPin size={16} />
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
          </div>
        )}
      </div>

      {/* Content - Only show list view content, map is handled at app level */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {searchViewMode === 'list' && (
          <div className="flex-1 overflow-auto">
            {/* Show results if we have search query, filters, or taxonomy/designation filters */}
            {(searchQuery || activeTaxonomy || activeDesignation || hasActiveFilters(searchFilters)) ? (
              <div className="p-3">
                {/* Filter Debug Info - only show when filters are active */}
                {(searchFilters.other?.favorites || searchFilters.rating) && (
                  <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="text-xs font-medium text-blue-800 mb-1">Filter Test Info:</div>
                    <div className="text-xs text-blue-700 space-y-1">
                      {searchFilters.other?.favorites && (
                        <div>✓ Favorites: {favoritesState.favoritePlaces.length} places, {favoritesState.favoritePOIs.length} POIs favorited</div>
                      )}
                      {searchFilters.rating && (
                        <div>✓ Min Rating: {searchFilters.rating}+ stars</div>
                      )}
                      <div>→ Results: {filteredTotalResults} items match criteria</div>
                    </div>
                  </div>
                )}
              {filteredTotalResults > 0 ? (
                <>
                  <p className="text-sm text-muted-foreground mb-3">
                    {activeTaxonomy ? (
                      <>Found {filteredTotalResults} {activeTaxonomy.name.toLowerCase()}</>
                    ) : activeDesignation ? (
                      <>Found {filteredTotalResults} {activeDesignation.name.toLowerCase()} places</>
                    ) : (
                      <>Found {filteredTotalResults} results for "{searchQuery}"</>
                    )}
                  </p>
                  
                  {/* Places Results */}
                  {filteredResults.places.length > 0 && (
                    <div className="mb-4">
                      <h3 className="font-semibold mb-2 text-sm uppercase tracking-wide text-muted-foreground">
                        Places ({filteredResults.places.length})
                      </h3>
                      <div className="space-y-3">
                        {filteredResults.places.map((place) => (
                          <PlaceCard 
                            key={place.id} 
                            place={place} 
                            showDistance 
                            onSelect={() => onPlaceSelect?.(place)}
                            favoritesState={favoritesState}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* POIs Results */}
                  {filteredResults.pois.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-2 text-sm uppercase tracking-wide text-muted-foreground">
                        Points of Interest ({filteredResults.pois.length})
                      </h3>
                      <div className="space-y-3">
                        {filteredResults.pois.map((poi) => (
                          <POICard 
                            key={poi.id} 
                            poi={poi} 
                            onSelect={() => onPOISelect?.(poi)}
                            favoritesState={favoritesState}
                          />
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
              
              {/* Test Filter Buttons */}
              <section className="mt-6">
                <h3 className="font-semibold mb-3 text-sm text-blue-600">🧪 Filter Tests</h3>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start text-xs"
                    onClick={() => {
                      handleSearch('Springs')
                      // Add test favorites
                      favoritesState.togglePlaceFavorite('1') // Ichetucknee Springs
                      favoritesState.togglePOIFavorite('poi-1') // Blue Hole
                    }}
                  >
                    🔍 Search "Springs" + Add Test Favorites
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start text-xs"
                    onClick={() => {
                      const testFilters = {
                        activities: [],
                        amenities: [],
                        designations: [],
                        poiTypes: [],
                        rating: 4.5,
                        accessibility: [],
                        other: {
                          petFriendly: false,
                          freeEntry: false,
                          familyFriendly: false,
                          favorites: false
                        }
                      }
                      setSearchFilters(testFilters)
                    }}
                  >
                    ⭐ Apply 4.5+ Star Rating Filter
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start text-xs"
                    onClick={() => {
                      const testFilters = {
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
                          favorites: true
                        }
                      }
                      setSearchFilters(testFilters)
                    }}
                  >
                    ❤️ Apply Favorites Filter
                  </Button>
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