import { useEffect, useRef, useState } from 'react'
import Map, { Marker, Popup, NavigationControl } from 'react-map-gl'
import type { MapRef } from 'react-map-gl'

interface MapProps {
  center: [number, number]
  zoom: number
  markers?: Array<{
    position: [number, number]
    popup: string
    color?: string
    id?: string
  }>
  userLocation?: [number, number] | null
  onMarkerClick?: (markerId: string) => void
}

// Generic marker component
function GenericMarker({ color = '#3374FF' }: { color?: string }) {
  return (
    <div 
      style={{
        width: '20px',
        height: '20px',
        background: color,
        border: '2px solid white',
        borderRadius: '50%',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
        transform: 'translate(-50%, -50%)',
        cursor: 'pointer'
      }}
    />
  )
}

// User location marker component
function UserLocationMarker() {
  return (
    <div 
      style={{
        width: '16px',
        height: '16px',
        background: '#3B82F6',
        border: '2px solid white',
        borderRadius: '50%',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
        transform: 'translate(-50%, -50%)',
        animation: 'pulse 2s infinite'
      }}
    />
  )
}

export default function MapComponent({ center, zoom, markers = [], userLocation, onMarkerClick }: MapProps) {
  const mapRef = useRef<MapRef>(null)
  const [selectedMarker, setSelectedMarker] = useState<{ position: [number, number], popup: string, id: string } | null>(null)
  const [viewState, setViewState] = useState({
    longitude: center[1],
    latitude: center[0],
    zoom: zoom
  })

  // Update view state when center or zoom changes
  useEffect(() => {
    setViewState({
      longitude: center[1],
      latitude: center[0],
      zoom: zoom
    })
  }, [center, zoom])

  return (
    <div className="w-full h-full" style={{ minHeight: '400px' }}>
      <Map
        {...viewState}
        onMove={evt => setViewState(evt.viewState)}
        ref={mapRef}
        style={{ width: '100%', height: '100%' }}
        mapStyle="https://demotiles.maplibre.org/style.json"
        attributionControl={false}
        cooperativeGestures={false}
        onClick={() => setSelectedMarker(null)}
      >
        {/* Navigation Controls */}
        <NavigationControl position="bottom-right" style={{ marginBottom: '20px', marginRight: '10px' }} />
        
        {/* User location marker */}
        {userLocation && (
          <Marker
            longitude={userLocation[1]}
            latitude={userLocation[0]}
          >
            <UserLocationMarker />
          </Marker>
        )}
        
        {/* Custom markers */}
        {markers.map((marker, index) => (
          <Marker
            key={marker.id || index}
            longitude={marker.position[1]}
            latitude={marker.position[0]}
            onClick={(e) => {
              e.originalEvent.stopPropagation()
              setSelectedMarker({
                position: marker.position,
                popup: marker.popup,
                id: marker.id || index.toString()
              })
              if (onMarkerClick) {
                onMarkerClick(marker.id || index.toString())
              }
            }}
          >
            <GenericMarker color={marker.color} />
          </Marker>
        ))}

        {/* Selected marker popup */}
        {selectedMarker && (
          <Popup
            longitude={selectedMarker.position[1]}
            latitude={selectedMarker.position[0]}
            onClose={() => setSelectedMarker(null)}
            closeButton={true}
            closeOnClick={false}
            maxWidth="300px"
          >
            <div 
              className="p-2" 
              dangerouslySetInnerHTML={{ __html: selectedMarker.popup }}
            />
          </Popup>
        )}

        {/* User location popup */}
        {userLocation && selectedMarker?.id === 'user-location' && (
          <Popup
            longitude={userLocation[1]}
            latitude={userLocation[0]}
            onClose={() => setSelectedMarker(null)}
            closeButton={true}
            closeOnClick={false}
          >
            <div className="p-2">
              <strong>Your Location</strong>
            </div>
          </Popup>
        )}
      </Map>
    </div>
  )
}