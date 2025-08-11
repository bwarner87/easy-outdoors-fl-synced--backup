import { useState, useEffect } from 'react'

interface GeolocationState {
  location: [number, number] | null
  error: string | null
  loading: boolean
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    location: null,
    error: null,
    loading: true
  })

  useEffect(() => {
    if (!navigator.geolocation) {
      setState({
        location: [29.6516, -82.3248], // Default to Gainesville, FL
        error: 'Geolocation not supported',
        loading: false
      })
      return
    }

    const success = (position: GeolocationPosition) => {
      setState({
        location: [position.coords.latitude, position.coords.longitude],
        error: null,
        loading: false
      })
    }

    const error = (error: GeolocationPositionError) => {
      setState({
        location: [29.6516, -82.3248], // Default to Gainesville, FL
        error: error.message,
        loading: false
      })
    }

    navigator.geolocation.getCurrentPosition(success, error, {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0
    })
  }, [])

  const refreshLocation = () => {
    if (!navigator.geolocation) return

    setState(prev => ({ ...prev, loading: true }))

    const success = (position: GeolocationPosition) => {
      setState({
        location: [position.coords.latitude, position.coords.longitude],
        error: null,
        loading: false
      })
    }

    const error = (error: GeolocationPositionError) => {
      setState(prev => ({
        ...prev,
        error: error.message,
        loading: false
      }))
    }

    navigator.geolocation.getCurrentPosition(success, error, {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0
    })
  }

  return {
    ...state,
    refreshLocation
  }
}