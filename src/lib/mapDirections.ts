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
  
  console.log('Opening directions for:', target.name, 'at coordinates:', destination)
  console.log('Selected location:', selectedLocation)
  console.log('Map app:', mapApp)
  
  // Format origin string from selected location if available
  const origin = selectedLocation ? 
    (selectedLocation.name || `${selectedLocation.latitude},${selectedLocation.longitude}`) : 
    undefined
  
  console.log('Origin:', origin)
  
  let url: string
  
  if (mapApp === 'Apple Maps') {
    // Apple Maps URL - exactly like the working sample
    const apple = new URL('http://maps.apple.com/')
    if (origin) apple.searchParams.set('saddr', origin)
    apple.searchParams.set('daddr', destination)
    apple.searchParams.set('dirflg', 'd')
    url = apple.toString()
  } else if (mapApp === 'Google Maps') {
    // Google Maps URL - exactly like the working sample
    const google = new URL('https://www.google.com/maps/dir/')
    google.searchParams.set('api', '1')
    if (origin) google.searchParams.set('origin', origin)
    google.searchParams.set('destination', destination)
    google.searchParams.set('travelmode', 'driving')
    url = google.toString()
  } else {
    throw new Error(`Unsupported map app: ${mapApp}`)
  }
  
  console.log(`Final URL for ${mapApp}:`, url)
  
  // Use the exact same method as the working sample code
  const openLink = (url: string) => {
    console.log('Opening URL:', url)
    // Add a small delay to ensure the click event has fully processed
    setTimeout(() => {
      window.open(url, '_blank', 'noopener,noreferrer')
    }, 10)
  }
  
  // Execute the link opening
  openLink(url)
}