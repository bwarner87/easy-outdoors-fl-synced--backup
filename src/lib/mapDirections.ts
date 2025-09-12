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
  
  // Multiple fallback strategies for opening links in sandboxed environments
  const openLink = (url: string) => {
    console.log('Attempting to open URL:', url)
    
    try {
      // Strategy 1: Try window.open with specific parameters
      const newWindow = window.open(url, '_blank', 'noopener,noreferrer')
      
      // Check if window was blocked
      if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
        console.log('Window.open was blocked, trying fallback...')
        throw new Error('Window blocked')
      }
      
      console.log('Successfully opened window')
      return
    } catch (error) {
      console.log('Window.open failed:', error)
    }
    
    try {
      // Strategy 2: Try creating a temporary link and clicking it
      console.log('Trying link click fallback...')
      const link = document.createElement('a')
      link.href = url
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      
      // Temporarily add to DOM
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      console.log('Link click attempted')
      return
    } catch (error) {
      console.log('Link click failed:', error)
    }
    
    try {
      // Strategy 3: Try using location assignment as last resort
      console.log('Trying location assignment fallback...')
      window.location.assign(url)
    } catch (error) {
      console.log('All strategies failed:', error)
      // Show user the URL as final fallback
      alert(`Please copy and paste this URL into your browser: ${url}`)
    }
  }
  
  // Execute the link opening with a small delay to ensure clean execution
  setTimeout(() => openLink(url), 50)
}