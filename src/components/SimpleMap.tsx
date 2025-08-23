import { useState } from 'react'
import { Map, Marker, NavigationControl } from 'react-map-gl/maplibre'
import type { ViewState } from 'react-map-gl/maplibre'
import { MapPin } from '@phosphor-icons/react'

interface SimpleMapProps {
  places: Array<{ id: string; name: string; lat: number; lon: number }>
  pois: Array<{ id: string; name: string; lat: number; lon: number }>
}

export default function SimpleMap({ places, pois }: SimpleMapProps) {
  const [viewState, setViewState] = useState<ViewState>({
    longitude: -82.3248,
    latitude: 29.6516,
    zoom: 9
  })

  return (
    <div className="w-full h-full">
      <Map
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        style={{ width: '100%', height: '100%' }}
        mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
      >
        <NavigationControl position="bottom-right" />
        
        {/* Render places */}
        {places.map((place) => (
          <Marker
            key={place.id}
            longitude={place.lon}
            latitude={place.lat}
          >
            <div className="cursor-pointer">
              <MapPin size={24} className="text-primary" />
            </div>
          </Marker>
        ))}
        
        {/* Render POIs */}
        {pois.map((poi) => (
          <Marker
            key={poi.id}
            longitude={poi.lon}
            latitude={poi.lat}
          >
            <div className="cursor-pointer">
              <MapPin size={16} className="text-secondary" />
            </div>
          </Marker>
        ))}
      </Map>
    </div>
  )
}