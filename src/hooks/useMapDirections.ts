import { useState, useCallback, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { type Place, type POI, type Location } from '@/lib/data'
import { openDirections, getDirectionsTarget, type MapApp } from '@/lib/mapDirections'

export function useMapDirections(selectedLocation?: Location | null) {
  const [userSettings, setUserSettings] = useKV('userSettings', {
    defaultMapsApp: 'None'
  })
  
  const [showMapAppSelection, setShowMapAppSelection] = useState(false)
  const [pendingDestination, setPendingDestination] = useState<{
    item: Place | POI
    name: string
  } | null>(null)
  
  // Debounce mechanism to prevent double clicks
  const lastClickTime = useRef<number>(0)
  const debounceDelay = 1000 // 1 second

  const handleGetDirections = useCallback(async (item: Place | POI) => {
    // Prevent rapid successive clicks
    const now = Date.now()
    if (now - lastClickTime.current < debounceDelay) {
      console.log('Ignoring rapid click')
      return
    }
    lastClickTime.current = now
    
    const target = getDirectionsTarget(item)
    
    // Get the most current user settings from KV to ensure we have the latest preference
    const currentSettings = await spark.kv.get<{ defaultMapsApp: string }>('userSettings') || { defaultMapsApp: 'None' }
    
    console.log('Map directions - current settings:', currentSettings)
    
    // If user has a preferred app set (not "None"), use it directly
    if (currentSettings.defaultMapsApp !== 'None') {
      console.log('Using preferred app:', currentSettings.defaultMapsApp)
      openDirections(target, currentSettings.defaultMapsApp as MapApp, selectedLocation)
      return
    }
    
    // Otherwise, show the app selection modal
    console.log('No preference set, showing modal')
    setPendingDestination({ item, name: item.name })
    setShowMapAppSelection(true)
  }, [selectedLocation])

  const handleMapAppSelection = useCallback((app: MapApp, rememberChoice: boolean) => {
    if (!pendingDestination) return
    
    // If user wants to remember their choice, update their settings
    if (rememberChoice) {
      setUserSettings(prev => ({ ...prev, defaultMapsApp: app }))
    }
    
    // Open directions with the selected app
    const target = getDirectionsTarget(pendingDestination.item)
    openDirections(target, app, selectedLocation)
    
    // Clean up
    setPendingDestination(null)
    setShowMapAppSelection(false)
  }, [pendingDestination, setUserSettings, selectedLocation])

  const handleCloseMapAppSelection = useCallback(() => {
    setPendingDestination(null)
    setShowMapAppSelection(false)
  }, [])

  return {
    handleGetDirections,
    showMapAppSelection,
    pendingDestination,
    handleMapAppSelection,
    handleCloseMapAppSelection,
    defaultMapsApp: userSettings.defaultMapsApp
  }
}