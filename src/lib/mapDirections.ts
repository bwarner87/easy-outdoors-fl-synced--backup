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

/**
 * Builds navigation URLs for Google Maps and Apple Maps
 * @param lat - Destination latitude
 * @param lng - Destination longitude  
 * @param origin - Optional origin location string
 * @param mode - Travel mode (driving, walking, bicycling, transit)
 * @returns Object with google and apple map URLs
 */
function buildNavLinks(
  lat: number,
  lng: number,
  origin?: string,
  mode: 'driving' | 'walking' | 'bicycling' | 'transit' = 'driving'
) {
  const dest = `${lat},${lng}`

  // Google Maps
  const google = new URL('https://www.google.com/maps/dir/')
  google.searchParams.set('api', '1')
  if (origin) google.searchParams.set('origin', origin)
  google.searchParams.set('destination', dest)
  google.searchParams.set('travelmode', mode)

  // Apple Maps
  const apple = new URL('http://maps.apple.com/')
  if (origin) apple.searchParams.set('saddr', origin)
  apple.searchParams.set('daddr', dest)
  const dirflg = mode === 'walking' ? 'w' : mode === 'bicycling' ? 'r' : mode === 'transit' ? 't' : 'd'
  apple.searchParams.set('dirflg', dirflg)

  return { google: google.toString(), apple: apple.toString() }
}

/**
 * Opens directions in the specified map application using window.open
 * 
 * @param target - The destination coordinates and name
 * @param mapApp - The map application to use ('Apple Maps' or 'Google Maps')
 * @param selectedLocation - Optional origin location from user's selection
 */
export function openDirections(target: DirectionsTarget, mapApp: MapApp, selectedLocation?: Location | null) {
  const { latitude, longitude } = target
  
  console.log('Opening directions for:', target.name, 'at coordinates:', latitude, longitude)
  console.log('Selected location:', selectedLocation)
  console.log('Map app:', mapApp)
  
  // Format origin string from selected location if available
  const origin = selectedLocation ? 
    (selectedLocation.name || `${selectedLocation.latitude},${selectedLocation.longitude}`) : 
    undefined
  
  console.log('Origin:', origin)
  
  // Use the working buildNavLinks function
  const { google, apple } = buildNavLinks(latitude, longitude, origin, 'driving')
  
  const url = mapApp === 'Apple Maps' ? apple : google
  console.log(`Final URL for ${mapApp}:`, url)
  
  // Use window.open - this is the standard approach that works reliably
  try {
    console.log('Opening URL in new tab:', url)
    window.open(url, '_blank', 'noopener,noreferrer')
  } catch (error) {
    console.log('Window.open failed:', error)
  }
}