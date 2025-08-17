import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Map, NavigationControl } from 'react-map-gl/maplibre'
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
  SlidersHorizontal
} from '@phosphor-icons/react'
import PlaceCard from '@/components/PlaceCard'
import POICard from '@/components/POICard'
import SearchMapView from '@/components/SearchMapView'
import { searchAll, getPOIsByTaxonomy, getTaxonomyById, getPlacesByDesignation, getDesignationById, type Place, type POI, type Taxonomy, type Designation } from '@/lib/data'

interface SearchScreenProps {
  onPlaceSelect?: (place: Place) => void
  onPOISelect?: (poi: POI) => void
  taxonomyFilter?: string // Added for taxonomy-based search
  designationFilter?: string // Added for designation-based search
}

export default function SearchScreen({ onPlaceSelect, onPOISelect, taxonomyFilter, designationFilter }: SearchScreenProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<{ places: Place[], pois: POI[] }>({ places: [], pois: [] })
  const [recentSearches] = useKV('recentSearches', [
    'Springs near Gainesville',
    'Easy hiking trails',
    'Dog-friendly parks',
    'Waterfalls'
  ])
  const [showFilters, setShowFilters] = useState(false)
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list')
  const [activeTaxonomy, setActiveTaxonomy] = useState<Taxonomy | null>(null)
  const [activeDesignation, setActiveDesignation] = useState<Designation | null>(null)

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

  return (
    <div className="flex flex-col h-full">
      {/* Search Header */}
      <div className="p-4 bg-card border-b border-border">
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <MagnifyingGlass 
              size={20} 
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" 
            />
            <Input
              placeholder="Search places, points of interest..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal size={20} />
          </Button>
        </div>

        {/* View Toggle and Content */}
        <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as 'list' | 'map')}>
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
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="p-4 bg-muted border-b border-border">
          <div className="grid grid-cols-2 gap-2 mb-3">
            <Button variant="outline" size="sm">Distance</Button>
            <Button variant="outline" size="sm">Activities</Button>
            <Button variant="outline" size="sm">Features</Button>
            <Button variant="outline" size="sm">Accessibility</Button>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm">Clear All</Button>
            <Button size="sm">Apply Filters</Button>
          </div>
        </div>
      )}

      {/* Content */}
      <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as 'list' | 'map')}>
        <div className="flex-1 overflow-auto">
          <TabsContent value="list" className="m-0">
            {searchQuery || activeTaxonomy || activeDesignation ? (
              <div className="p-4">
                {totalResults > 0 ? (
                  <>
                    <p className="text-sm text-muted-foreground mb-4">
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
                      <div className="mb-6">
                        <h3 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted-foreground">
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
                        <h3 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted-foreground">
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
              <div className="p-4">
                {/* Recent Searches */}
                <section className="mb-6">
                  <h3 className="font-semibold mb-3">Recent Searches</h3>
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
                      'Easy trails',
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
          </TabsContent>

          <TabsContent value="map" className="m-0 h-full">
            <div style={{ height: 'calc(100vh - 280px)' }} className="relative">
              <Map
                initialViewState={{
                  longitude: -81.5158,
                  latitude: 27.6648,
                  zoom: 8
                }}
                mapStyle="https://demotiles.maplibre.org/style.json"
                mapLib={import('maplibre-gl')}
                style={{ width: '100%', height: '100%' }}
              >
                <NavigationControl position="top-right" />
                <SearchMapView 
                  places={searchResults.places}
                  pois={searchResults.pois}
                  showPOIs={true}
                  userLocation={null}
                  onPoiSelected={onPOISelect}
                  onPlaceSelected={onPlaceSelect}
                />
              </Map>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}