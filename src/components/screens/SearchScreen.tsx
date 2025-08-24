import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  MagnifyingGlass, 
  Funnel, 
  MapPin,
  List,
  SlidersHorizontal,
  X
} from '@phosphor-icons/react'
import PlaceCard from '@/components/PlaceCard'
import POICard from '@/components/POICard'
import LocationPermissionPrompt from '@/components/LocationPermissionPrompt'
import { searchAll, getPOIsByTaxonomy, getTaxonomyById, getPlacesByDesignation, getDesignationById, type Place, type POI, type Taxonomy, type Designation } from '@/lib/data'
import { type FilterOptions } from '@/components/screens/FiltersScreen'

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
  onShowFilters: () => void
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
  onShowFilters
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
        setSearchQuery(`${taxonomy.name} features`)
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
        setSearchQuery(`${designation.name} places`)
      }
    } else {
      setActiveDesignation(null)
    }
  }, [designationFilter])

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

  // Check if any filters are active
  const hasActiveFilters = () => {
    return searchFilters.distance !== 'any' ||
           searchFilters.activities.length > 0 ||
           searchFilters.features.length > 0 ||
           searchFilters.accessibility.length > 0 ||
           Object.values(searchFilters.other).some(value => value)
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
          <Button 
            variant="outline" 
            size="icon"
            onClick={onShowFilters}
            className={`h-9 w-9 relative ${hasActiveFilters() ? 'border-primary text-primary' : ''}`}
          >
            <SlidersHorizontal size={18} />
            {hasActiveFilters() && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full" />
            )}
          </Button>
        </div>

        {/* View Toggle and Content */}
        <Tabs value={searchViewMode} onValueChange={(value) => setSearchViewMode(value as 'list' | 'map')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="list" className="flex items-center gap-2">
              <List size={16} />
              List
            </TabsTrigger>
            <TabsTrigger value="map" className="flex items-center gap-2">
              <MapPin size={16} />
              Map
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Active Filters Indicator */}
        {hasActiveFilters() && (
          <div className="mt-2 flex flex-wrap gap-1">
            {searchFilters.distance !== 'any' && (
              <Badge variant="secondary" className="text-xs">
                {searchFilters.distance === '5' ? 'Within 5 miles' :
                 searchFilters.distance === '10' ? 'Within 10 miles' :
                 searchFilters.distance === '25' ? 'Within 25 miles' :
                 searchFilters.distance === '50' ? 'Within 50 miles' : ''}
              </Badge>
            )}
            {searchFilters.activities.map(activity => (
              <Badge key={activity} variant="secondary" className="text-xs capitalize">
                {activity}
              </Badge>
            ))}
            {searchFilters.features.map(feature => (
              <Badge key={feature} variant="secondary" className="text-xs">
                {feature.replace('-', ' ')}
              </Badge>
            ))}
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
            {searchFilters.other.wheelchairAccessible && (
              <Badge variant="secondary" className="text-xs">Wheelchair Accessible</Badge>
            )}
            {searchFilters.other.familyFriendly && (
              <Badge variant="secondary" className="text-xs">Family Friendly</Badge>
            )}
          </div>
        )}
      </div>

      {/* Content - Only show list view content, map is handled at app level */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {searchViewMode === 'list' && (
          <div className="flex-1 overflow-auto">
            {searchQuery || activeTaxonomy || activeDesignation ? (
              <div className="p-3">
              {totalResults > 0 ? (
                <>
                  <p className="text-sm text-muted-foreground mb-3">
                    {activeTaxonomy ? (
                      <>Found {totalResults} {activeTaxonomy.name.toLowerCase()} features</>
                    ) : activeDesignation ? (
                      <>Found {totalResults} {activeDesignation.name.toLowerCase()} places</>
                    ) : (
                      <>Found {totalResults} results for "{searchQuery}"</>
                    )}
                  </p>
                  
                  {/* Places Results */}
                  {searchResults.places.length > 0 && (
                    <div className="mb-4">
                      <h3 className="font-semibold mb-2 text-sm uppercase tracking-wide text-muted-foreground">
                        Places ({searchResults.places.length})
                      </h3>
                      <div className="space-y-3">
                        {searchResults.places.map((place) => (
                          <PlaceCard 
                            key={place.id} 
                            place={place} 
                            showDistance 
                            onSelect={() => onPlaceSelect?.(place)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* POIs Results */}
                  {searchResults.pois.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-2 text-sm uppercase tracking-wide text-muted-foreground">
                        Points of Interest ({searchResults.pois.length})
                      </h3>
                      <div className="space-y-3">
                        {searchResults.pois.map((poi) => (
                          <POICard 
                            key={poi.id} 
                            poi={poi} 
                            onSelect={() => onPOISelect?.(poi)}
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
                      <>No {activeTaxonomy.name.toLowerCase()} features found</>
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
                    'Ichetucknee Springs',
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