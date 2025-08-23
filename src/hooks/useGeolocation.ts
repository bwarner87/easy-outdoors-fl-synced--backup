import { useState, useEffect, useCallback } from 'react'
import { useKV } from '@github/spark/hooks'

type PermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported'

interface GeolocationState {
  latitude: number | null
  longitude: number | null
  accuracy: number | null
  error: GeolocationPositionError | null
  loading: boolean
  permissionState: PermissionState
  hasPrompted: boolean
}

interface GeolocationOptions {
  enableHighAccuracy?: boolean
  timeout?: number
  maximumAge?: number
  watchPosition?: boolean
}

/**
 * Custom hook for managing geolocation with fallback to stored location
 * Provides the user's current location with error handling and loading states
 */
export function useGeolocation(options: GeolocationOptions = {}) {
  const {
    enableHighAccuracy = true,
    timeout = 10000,
    maximumAge = 60000, // Cache for 1 minute
    watchPosition = false
  } = options

  // Store last known location in persistent storage
  const [lastKnownLocation, setLastKnownLocation] = useKV<{
    latitude: number
    longitude: number
    timestamp: number
  } | null>('user-location', null)

  // Track if we've shown the permission prompt (check both persistent and session storage)
  const [hasShownPermissionPrompt, setHasShownPermissionPrompt] = useKV('location-permission-prompted', false)
  
  // Check if we've shown the welcome prompt this session (should only show once per session)
  const hasSeenWelcomePromptThisSession = sessionStorage.getItem('has-seen-welcome-location-prompt') === 'true'

  // Determine if we have a valid cached location (within 24 hours)
  const hasValidCachedLocation = lastKnownLocation && 
    (Date.now() - lastKnownLocation.timestamp) < 24 * 60 * 60 * 1000

  // If we have both prompted before AND have a valid cached location, consider permission granted
  const hasEffectivePermission = hasShownPermissionPrompt && hasValidCachedLocation

  const [state, setState] = useState<GeolocationState>({
    latitude: hasEffectivePermission ? lastKnownLocation!.latitude : null,
    longitude: hasEffectivePermission ? lastKnownLocation!.longitude : null,
    accuracy: null,
    error: null,
    loading: false,
    permissionState: hasEffectivePermission ? 'granted' : ('geolocation' in navigator ? 'prompt' : 'unsupported'),
    hasPrompted: hasShownPermissionPrompt || hasSeenWelcomePromptThisSession || hasEffectivePermission
  })

  const [watchId, setWatchId] = useState<number | null>(null)

  const handleSuccess = useCallback((position: GeolocationPosition) => {
    const { latitude, longitude, accuracy } = position.coords
    
    setState(prev => ({
      ...prev,
      latitude,
      longitude,
      accuracy,
      error: null,
      loading: false,
      permissionState: 'granted'
    }))

    // Store the location for future use
    setLastKnownLocation({
      latitude,
      longitude,
      timestamp: Date.now()
    })
  }, [setLastKnownLocation])

  const handleError = useCallback((error: GeolocationPositionError) => {
    const permissionState: PermissionState = 
      error.code === error.PERMISSION_DENIED ? 'denied' : 'prompt'
    
    setState(prev => ({
      ...prev,
      error,
      loading: false,
      permissionState
    }))
    
    // If we have a cached location and it's recent (within 24 hours), use it
    if (lastKnownLocation && (Date.now() - lastKnownLocation.timestamp) < 24 * 60 * 60 * 1000) {
      setState(prev => ({
        ...prev,
        latitude: lastKnownLocation.latitude,
        longitude: lastKnownLocation.longitude,
        error,
        permissionState
      }))
    }
  }, [lastKnownLocation])

  const getCurrentPosition = useCallback(() => {
    if (!navigator.geolocation) {
      setState(prev => ({
        ...prev,
        permissionState: 'unsupported',
        error: new GeolocationPositionError()
      }))
      return
    }

    setState(prev => ({ ...prev, loading: true, error: null }))

    const positionOptions: PositionOptions = {
      enableHighAccuracy,
      timeout,
      maximumAge
    }

    if (watchPosition) {
      const id = navigator.geolocation.watchPosition(
        handleSuccess,
        handleError,
        positionOptions
      )
      setWatchId(id)
    } else {
      navigator.geolocation.getCurrentPosition(
        handleSuccess,
        handleError,
        positionOptions
      )
    }
  }, [enableHighAccuracy, timeout, maximumAge, watchPosition, handleSuccess, handleError])

  const requestPermission = useCallback(() => {
    setHasShownPermissionPrompt(true)
    setState(prev => ({ ...prev, hasPrompted: true }))
    // Also set session storage to prevent re-prompting this session
    sessionStorage.setItem('has-seen-welcome-location-prompt', 'true')
    getCurrentPosition()
  }, [getCurrentPosition, setHasShownPermissionPrompt])

  const clearWatch = useCallback(() => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId)
      setWatchId(null)
    }
  }, [watchId])

  // Check for cached location on mount and set if permission was previously granted
  useEffect(() => {
    if (lastKnownLocation && hasShownPermissionPrompt && !state.latitude) {
      // Only use cached location if we've previously prompted and don't have current location
      const isLocationRecent = (Date.now() - lastKnownLocation.timestamp) < 24 * 60 * 60 * 1000
      if (isLocationRecent) {
        setState(prev => ({
          ...prev,
          latitude: lastKnownLocation.latitude,
          longitude: lastKnownLocation.longitude,
          permissionState: 'granted'
        }))
      }
    }
  }, [lastKnownLocation, hasShownPermissionPrompt, state.latitude])

  // Don't automatically start geolocation - wait for permission request
  useEffect(() => {
    // Only automatically get position if we have both prompted before AND have recent cached location
    const hasPromptedBefore = hasShownPermissionPrompt || hasSeenWelcomePromptThisSession
    const shouldAutoRequest = hasPromptedBefore && 
      lastKnownLocation && 
      (Date.now() - lastKnownLocation.timestamp) < 24 * 60 * 60 * 1000
    
    if (shouldAutoRequest && navigator.geolocation && !state.loading) {
      getCurrentPosition()
    }
    
    return () => {
      clearWatch()
    }
  }, [hasShownPermissionPrompt, hasSeenWelcomePromptThisSession, lastKnownLocation, getCurrentPosition, clearWatch, state.loading])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId)
      }
    }
  }, [watchId])

  return {
    ...state,
    requestPermission,
    getCurrentPosition,
    clearWatch,
    isSupported: 'geolocation' in navigator,
    hasLocation: state.latitude !== null && state.longitude !== null,
    shouldShowPrompt: !state.hasPrompted && state.permissionState === 'prompt' && !hasSeenWelcomePromptThisSession && !hasEffectivePermission
  }
}

// Create a mock GeolocationPositionError for when geolocation is not supported
class GeolocationPositionError implements GeolocationPositionError {
  readonly PERMISSION_DENIED = 1
  readonly POSITION_UNAVAILABLE = 2
  readonly TIMEOUT = 3
  readonly code = this.POSITION_UNAVAILABLE
  readonly message = 'Geolocation is not supported by this browser'
}