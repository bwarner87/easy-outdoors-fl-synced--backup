import { useEffect, useRef } from 'react'
import L from 'leaflet'

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

interface MapProps {
  center: [number, number]
  zoom: number
  markers?: Array<{
    position: [number, number]
    popup: string
    color?: string
  }>
  userLocation?: [number, number] | null
  onMarkerClick?: (markerId: string) => void
}

export default function Map({ center, zoom, markers = [], userLocation, onMarkerClick }: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)

  useEffect(() => {
    if (!mapRef.current) return

    // Initialize map
    const map = L.map(mapRef.current).setView(center, zoom)

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map)

    mapInstanceRef.current = map

    return () => {
      map.remove()
    }
  }, [])

  useEffect(() => {
    if (!mapInstanceRef.current) return

    // Clear existing markers
    mapInstanceRef.current.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        mapInstanceRef.current?.removeLayer(layer)
      }
    })

    // Add user location marker
    if (userLocation) {
      const userMarker = L.marker(userLocation, {
        icon: L.divIcon({
          html: `<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>`,
          className: 'user-location-marker',
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        })
      }).addTo(mapInstanceRef.current)
      
      userMarker.bindPopup('<strong>Your Location</strong>')
    }

    // Add place markers
    markers.forEach((marker, index) => {
      const leafletMarker = L.marker(marker.position).addTo(mapInstanceRef.current!)
      leafletMarker.bindPopup(marker.popup)
      
      if (onMarkerClick) {
        leafletMarker.on('click', () => onMarkerClick(index.toString()))
      }
    })
  }, [markers, userLocation, onMarkerClick])

  useEffect(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(center, zoom)
    }
  }, [center, zoom])

  return (
    <div
      ref={mapRef}
      className="w-full h-full"
      style={{ minHeight: '400px' }}
    />
  )
}