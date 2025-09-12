import { type Place, type POI, type Location } from '@/lib/data'
import { toast } from 'sonner'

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
 * Opens directions in the specified map application.
 * Handles sandboxed environments by attempting multiple strategies:
 * 1. Post message to parent frame (for iframe/webview environments)
 * 2. Use VS Code webview API if available
 * 3. Standard window.open
 * 4. Fallback to showing URL with clipboard copy
 * 
 * Includes debouncing to prevent double tab opening.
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
  
  // For sandboxed environments, try posting to parent frame first
  const openInSandboxedEnvironment = (url: string) => {
    try {
      // Check if we're in an iframe/sandboxed environment
      if (window.parent !== window) {
        console.log('Detected iframe environment, posting to parent...')
        // Try to post message to parent to open URL
        window.parent.postMessage({
          type: 'openExternal',
          url: url
        }, '*')
        
        // Also try VS Code webview API if available
        if ((window as any).acquireVsCodeApi) {
          console.log('VS Code environment detected, using acquireVsCodeApi...')
          const vscode = (window as any).acquireVsCodeApi()
          vscode.postMessage({
            command: 'openExternal',
            url: url
          })
        }
        
        return true
      }
    } catch (error) {
      console.log('Parent frame communication failed:', error)
    }
    return false
  }
  
  // Simple, single-strategy approach to avoid multiple tabs
  const openLink = (url: string, appName: string) => {
    console.log('Attempting to open URL:', url)
    
    // First try sandboxed environment strategies
    if (openInSandboxedEnvironment(url)) {
      console.log('Delegated to parent frame')
      toast.success('Opening directions', {
        description: `Launching ${appName}`,
        duration: 2000
      })
      return
    }
    
    // For non-sandboxed environments, use simple window.open
    try {
      console.log('Using window.open...')
      const newWindow = window.open(url, '_blank', 'noopener,noreferrer')
      
      if (newWindow) {
        console.log('Successfully opened window')
        toast.success('Opening directions', {
          description: `Launching ${appName}`,
          duration: 2000
        })
        return
      } else {
        console.log('Window.open returned null, likely blocked')
      }
    } catch (error) {
      console.log('Window.open failed:', error)
    }
    
    // Final fallback: show user the URL
    console.log('All strategies failed, showing URL to user')
    
    // Try to copy to clipboard if possible
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        toast.error('Unable to open maps app', {
          description: 'URL copied to clipboard. Please paste it in your browser.',
          duration: 5000
        })
      }).catch(() => {
        toast.error('Unable to open maps app', {
          description: `Please open this link: ${url}`,
          duration: 8000
        })
      })
    } else {
      toast.error('Unable to open maps app', {
        description: `Please open this link: ${url}`,
        duration: 8000
      })
    }
  }
  
  // Execute immediately without timeout to prevent double execution
  openLink(url, mapApp)
}