import React, { useState } from 'react'
import { Map, Marker, NavigationControl, type ViewState } from 'react-map-gl/maplibre'
import { MapPin, NavigationArrow } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { useGeolocation } from '@/hooks/useGeolocation'

interface SimpleMapProps {
  places: Array<{ id: string; name: string; lat: number; lon: number }>
  pois: Array<{ id: string; name: string; lat: number; lon: number }>
}

export default function SimpleMap({ places, pois }: SimpleMapProps) {
  const [viewState, setViewState] = useState<ViewState>({
    longitude: -82.3248,
    latitude: 29.6516,
    zoom: 9,
    bearing: 0,
    pitch: 0,
    padding: { top: 0, bottom: 0, left: 0, right: 0 }
  })

  // Get user's actual location using geolocation API
  const { latitude, longitude, loading: locationLoading, hasLocation } = useGeolocation({
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 60000 // Cache for 1 minute
  })
  
  // Use actual location or fallback to Jacksonville, FL for demo
  const userLocation = hasLocation ? {
    longitude: longitude!,
    latitude: latitude!
  } : {
    longitude: -81.6557, // Jacksonville, FL fallback
    latitude: 30.3322
  }

  const handleCenterOnLocation = () => {
    if (hasLocation || userLocation) {
      setViewState({
        ...viewState,
        longitude: userLocation.longitude,
        latitude: userLocation.latitude,
        zoom: Math.max(viewState.zoom, 12)
      })
    }
  }

  return (
    <div className="relative w-full h-full">
      <Map
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        style={{ width: '100%', height: '100%' }}
        mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
        mapLib={import('maplibre-gl')}
      >
        <NavigationControl position="bottom-right" />
        
        {/* User location marker */}
        {userLocation && (
          <Marker
            longitude={userLocation.longitude}
            latitude={userLocation.latitude}
          >
            <div className="relative">
              <div 
                className="w-4 h-4 rounded-full shadow-lg"
                style={{ 
                  backgroundColor: '#0D3F5F',
                  animation: locationLoading ? 'pulse 2s infinite' : hasLocation ? 'pulse 2s infinite' : 'none'
                }}
              />
              <div 
                className="absolute inset-0 w-4 h-4 rounded-full animate-ping"
                style={{ backgroundColor: '#0D3F5F', opacity: 0.3 }}
              />
            </div>
          </Marker>
        )}
        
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

      {/* Location Center Button */}
      <div className="absolute top-4 right-4 z-10">
        <Button
          size="sm"
          onClick={handleCenterOnLocation}
          disabled={!userLocation || locationLoading}
          className="w-10 h-10 p-0 shadow-lg"
          style={{
            backgroundColor: (hasLocation || userLocation) && !locationLoading ? '#0D3F5F' : undefined,
            borderColor: (hasLocation || userLocation) && !locationLoading ? '#0D3F5F' : undefined,
            opacity: locationLoading ? 0.6 : 1
          }}
          title={
            locationLoading ? 'Getting your location...' :
            hasLocation ? 'Center on your location' :
            'Center on fallback location'
          }
        >
          <NavigationArrow 
            size={18} 
            className={
              (hasLocation || userLocation) && !locationLoading ? 'text-white' : ''
            }
            style={{
              animation: locationLoading ? 'spin 1s linear infinite' : 'none'
            }}
          />
        </Button>
      </div>
    </div>
  )
}