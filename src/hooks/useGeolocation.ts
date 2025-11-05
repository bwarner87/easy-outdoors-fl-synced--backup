import React, { useState, useEffect, useCallback, useMemo } from 'react'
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
  enabled?: boolean
}

/**
 * Custom hook for managing geolocation with fallback to stored location
 * Provides the user's current location with error handling and loading states
 */
export function useGeolocation(options: GeolocationOptions = {}) {
  const {
    enableHighAccuracy = true,
    timeout = 10000,
    maximumAge = 60000,
    watchPosition = false,
    enabled = true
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
  // Use a state to avoid accessing sessionStorage during SSR or initial render
  const [hasSeenWelcomePromptThisSession, setHasSeenWelcomePromptThisSession] = useState(false)
  
  // Initialize from sessionStorage after mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setHasSeenWelcomePromptThisSession(sessionStorage.getItem('has-seen-welcome-location-prompt') === 'true')
    }
  }, [])

  // Determine if we have a valid cached location (within 24 hours)
  const hasValidCachedLocation = useMemo(() => {
    return lastKnownLocation && (Date.now() - lastKnownLocation.timestamp) < 24 * 60 * 60 * 1000
  }, [lastKnownLocation])

  // If we have both prompted before AND have a valid cached location, consider permission granted
  const hasEffectivePermission = useMemo(() => {
    return hasShownPermissionPrompt && hasValidCachedLocation
  }, [hasShownPermissionPrompt, hasValidCachedLocation])

  const [state, setState] = useState<GeolocationState>({
    latitude: null,
    longitude: null,
    accuracy: null,
    error: null,
    loading: false,
    permissionState: typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'prompt' : 'unsupported',
    hasPrompted: false
  })

  // Initialize state with cached location if available after first render
  useEffect(() => {
    const hasPermission = hasShownPermissionPrompt && hasValidCachedLocation
    if (hasPermission && lastKnownLocation) {
      setState(prev => ({
        ...prev,
        latitude: lastKnownLocation.latitude,
        longitude: lastKnownLocation.longitude,
        permissionState: 'granted',
        hasPrompted: true
      }))
    } else {
      setState(prev => ({
        ...prev,
        hasPrompted: hasShownPermissionPrompt || hasSeenWelcomePromptThisSession,
        // Set initial permission state to 'granted' if we have cached permission, to avoid state changes
        permissionState: hasPermission ? 'granted' : prev.permissionState
      }))
    }
  }, [hasShownPermissionPrompt, hasValidCachedLocation, lastKnownLocation, hasSeenWelcomePromptThisSession])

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
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setState(prev => ({
        ...prev,
        permissionState: 'unsupported',
        error: new GeolocationPositionError()
      }))
      return
    }

    // Prevent multiple simultaneous requests
    if (state.loading) return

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
  }, [enableHighAccuracy, timeout, maximumAge, watchPosition, handleSuccess, handleError, state.loading])

  const requestPermission = useCallback(() => {
    setHasShownPermissionPrompt(true)
    setState(prev => ({ ...prev, hasPrompted: true }))
    // Also set session storage to prevent re-prompting this session
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('has-seen-welcome-location-prompt', 'true')
      setHasSeenWelcomePromptThisSession(true)
    }
    getCurrentPosition()
  }, [getCurrentPosition, setHasShownPermissionPrompt])

  const clearWatch = useCallback(() => {
    if (watchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId)
      setWatchId(null)
    }
  }, [watchId])

  // Check for cached location on mount and set if permission was previously granted
  useEffect(() => {
    if (lastKnownLocation && hasShownPermissionPrompt && !state.latitude && !state.loading) {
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
  }, [lastKnownLocation, hasShownPermissionPrompt]) // Removed state.latitude dependency to prevent loops

  // Only automatically request location if we have explicit permission and geolocation is enabled
  useEffect(() => {
    // Skip if geolocation is disabled
    if (!enabled) return
    
    // Only auto-request if we have previously granted permission AND don't have a current location
    const hasPromptedBefore = hasShownPermissionPrompt || hasSeenWelcomePromptThisSession
    const shouldAutoRequest = hasPromptedBefore && 
      !state.latitude && 
      !state.loading && 
      typeof navigator !== 'undefined' &&
      navigator.geolocation &&
      state.permissionState !== 'denied'
    
    if (shouldAutoRequest) {
      getCurrentPosition()
    }
    
    return () => {
      clearWatch()
    }
  }, [enabled, hasShownPermissionPrompt, hasSeenWelcomePromptThisSession, state.latitude, state.loading, state.permissionState, getCurrentPosition, clearWatch])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId)
      }
    }
  }, [watchId])

  // Memoize the shouldShowPrompt calculation for performance
  const shouldShowPrompt = useMemo(() => {
    return !state.hasPrompted && 
           state.permissionState === 'prompt' && 
           !hasSeenWelcomePromptThisSession && 
           !hasEffectivePermission
  }, [state.hasPrompted, state.permissionState, hasSeenWelcomePromptThisSession, hasEffectivePermission])

  return {
    ...state,
    requestPermission,
    getCurrentPosition,
    clearWatch,
    isSupported: typeof navigator !== 'undefined' && 'geolocation' in navigator,
    hasLocation: state.latitude !== null && state.longitude !== null,
    shouldShowPrompt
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