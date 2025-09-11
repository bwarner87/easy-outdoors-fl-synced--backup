import { type Place, type POI, type Location } from '@/lib/data'

export type MapApp = 'Apple Maps' | 'Google Maps'

export interface DirectionsTarget {
  name: string
  latitude: number
  longitude: number
}

export function getDirectionsTarget(item: Place | POI): DirectionsTarget {
  return {
    name: item.name,
    latitude: item.lat,
    longitude: item.lon
  }
}

export function openDirections(target: DirectionsTarget, mapApp: MapApp, selectedLocation?: Location | null) {
  const { name, latitude, longitude } = target
  const encodedName = encodeURIComponent(name)
  
  let url: string
  
  switch (mapApp) {
    case 'Apple Maps':
      // Apple Maps URL scheme
      if (selectedLocation) {
        // Include starting location when selected location is available
        url = `maps://maps.apple.com/?saddr=${selectedLocation.latitude},${selectedLocation.longitude}&daddr=${latitude},${longitude}&dirflg=d&t=m`
      } else {
        // Let Apple Maps use current location
        url = `maps://maps.apple.com/?daddr=${latitude},${longitude}&dirflg=d&t=m`
      }
      break
    case 'Google Maps':
      // Google Maps URL
      if (selectedLocation) {
        // Include starting location when selected location is available
        url = `https://www.google.com/maps/dir/?api=1&origin=${selectedLocation.latitude},${selectedLocation.longitude}&destination=${latitude},${longitude}&travelmode=driving`
      } else {
        // Let Google Maps use current location
        url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`
      }
      break
    default:
      throw new Error(`Unsupported map app: ${mapApp}`)
  }
  
  // Try to open the URL
  try {
    window.open(url, '_blank')
  } catch (error) {
    console.error('Failed to open directions:', error)
    // Fallback to Google Maps web if native app fails
    if (mapApp === 'Apple Maps') {
      const fallbackUrl = selectedLocation 
        ? `https://www.google.com/maps/dir/?api=1&origin=${selectedLocation.latitude},${selectedLocation.longitude}&destination=${latitude},${longitude}&travelmode=driving`
        : `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`
      window.open(fallbackUrl, '_blank')
    }
  }
}