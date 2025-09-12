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
      // Apple Maps URL - using http format that works in browsers
      if (selectedLocation) {
        // Format selected location as "City,State" if it has a name, otherwise use coordinates
        const originString = selectedLocation.name ? encodeURIComponent(selectedLocation.name) : `${selectedLocation.latitude},${selectedLocation.longitude}`
        url = `http://maps.apple.com/?saddr=${originString}&daddr=${latitude},${longitude}&dirflg=d`
      } else {
        // Let Apple Maps use current location
        url = `http://maps.apple.com/?daddr=${latitude},${longitude}&dirflg=d`
      }
      break
    case 'Google Maps':
      // Google Maps URL - using the exact format from your working example
      if (selectedLocation) {
        // Format selected location as "City,State" if it has a name, otherwise use coordinates
        const originString = selectedLocation.name ? encodeURIComponent(selectedLocation.name) : `${selectedLocation.latitude},${selectedLocation.longitude}`
        url = `https://www.google.com/maps/dir/?api=1&origin=${originString}&destination=${latitude},${longitude}&travelmode=driving`
      } else {
        // Let Google Maps use current location
        url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`
      }
      break
    default:
      throw new Error(`Unsupported map app: ${mapApp}`)
  }
  
  // Try to open the URL - use noopener,noreferrer to avoid iframe blocking
  try {
    window.open(url, '_blank', 'noopener,noreferrer')
  } catch (error) {
    console.error('Failed to open directions:', error)
    // Fallback to Google Maps web if native app fails
    if (mapApp === 'Apple Maps') {
      const fallbackUrl = selectedLocation 
        ? `https://www.google.com/maps/dir/?api=1&origin=${selectedLocation.latitude},${selectedLocation.longitude}&destination=${latitude},${longitude}&travelmode=driving`
        : `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`
      window.open(fallbackUrl, '_blank', 'noopener,noreferrer')
    }
  }
}