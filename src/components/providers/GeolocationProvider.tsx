import React, { createContext, useContext } from 'react'
import { useGeolocation } from '@/hooks/useGeolocation'

interface GeolocationContextType {
  latitude: number | null
  longitude: number | null
  accuracy: number | null
  error: GeolocationPositionError | null
  loading: boolean
  permissionState: 'prompt' | 'granted' | 'denied' | 'unsupported'
  hasPrompted: boolean
  requestPermission: () => void
  getCurrentPosition: () => void
  clearWatch: () => void
  isSupported: boolean
  hasLocation: boolean
  shouldShowPrompt: boolean
}

const GeolocationContext = createContext<GeolocationContextType | null>(null)

export function GeolocationProvider({ children }: { children: React.ReactNode }) {
  const geolocation = useGeolocation({
    enableHighAccuracy: true,
    timeout: 15000,
    maximumAge: 300000, // 5 minutes cache
    watchPosition: false
  })

  return (
    <GeolocationContext.Provider value={geolocation}>
      {children}
    </GeolocationContext.Provider>
  )
}

export function useGeolocationContext() {
  const context = useContext(GeolocationContext)
  if (!context) {
    throw new Error('useGeolocationContext must be used within a GeolocationProvider')
  }
  return context
}