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
  X,
  Warning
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
  
  // Combine places and POIs for display
  const hasResults = searchResults.places.length > 0 || searchResults.pois.length > 0
  const placesToShow = hasResults ? searchResults.places : samplePlaces.slice(0, 5)
  const poisToShow = hasResults ? searchResults.pois : samplePOIs.slice(0, 5)

  return (
    <div className="relative w-full h-full bg-gray-100">
      {/* Map Container */}
      <div className="h-full w-full relative">
        <Map
          {...viewState}
          onMove={evt => setViewState(evt.viewState)}
          style={{ width: '100%', height: '100%' }}
          mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
        >
          <NavigationControl position="bottom-right" />
          
          {/* Render places */}
          {placesToShow.map((place) => (
            <Marker
              key={place.id}
              longitude={place.lon}
              latitude={place.lat}
            >
              <div className="cursor-pointer">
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
          ))}
          
          {/* Render POIs */}
          {poisToShow.map((poi) => (
            <Marker
              key={poi.id}
              longitude={poi.lon}
              latitude={poi.lat}
            >
              <div className="cursor-pointer">
                <svg width="16" height="16" viewBox="0 0 16 16">
                  <circle cx="8" cy="8" r="7" fill="#66C800" stroke="white" strokeWidth="2" />
                  <circle cx="8" cy="8" r="3" fill="white" />
                </svg>
              </div>
            </Marker>
          ))}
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