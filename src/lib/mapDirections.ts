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
  const { latitude, longitude } = target
  const destination = `${latitude},${longitude}`
  
  let url: string
  
  switch (mapApp) {
    case 'Apple Maps': {
      // Apple Maps URL - using URL constructor for proper encoding
      const apple = new URL('http://maps.apple.com/')
      if (selectedLocation) {
        // Format selected location as "City,State" if it has a name, otherwise use coordinates
        const originString = selectedLocation.name || `${selectedLocation.latitude},${selectedLocation.longitude}`
        apple.searchParams.set('saddr', originString)
      }
      apple.searchParams.set('daddr', destination)
      apple.searchParams.set('dirflg', 'd') // d = driving
      url = apple.toString()
      break
    }
    case 'Google Maps': {
      // Google Maps URL - using URL constructor for proper encoding
      const google = new URL('https://www.google.com/maps/dir/')
      google.searchParams.set('api', '1')
      if (selectedLocation) {
        // Format selected location as "City,State" if it has a name, otherwise use coordinates
        const originString = selectedLocation.name || `${selectedLocation.latitude},${selectedLocation.longitude}`
        google.searchParams.set('origin', originString)
      }
      google.searchParams.set('destination', destination)
      google.searchParams.set('travelmode', 'driving')
      url = google.toString()
      break
    }
    default:
      throw new Error(`Unsupported map app: ${mapApp}`)
  }
  
  console.log(`Opening ${mapApp} directions:`, url)
  
  // Open the URL using window.open with proper flags to avoid iframe blocking
  window.open(url, '_blank', 'noopener,noreferrer')
}