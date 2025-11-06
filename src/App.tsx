import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { 
  Compass, 
  User
} from '@phosphor-icons/react'
import Navigation from '@/components/Navigation'
import HomeScreen from '@/components/screens/HomeScreen'
import SearchScreen from '@/components/screens/SearchScreen'
import SearchMapView from '@/components/SearchMapView'
import ProfileScreen from '@/components/screens/ProfileScreen'
import GearScreen from '@/components/screens/GearScreen'
import AccomplishmentsScreen from '@/components/screens/AccomplishmentsScreen'
import LandingScreen from '@/components/screens/LandingScreen'
import LoginScreen from '@/components/screens/LoginScreen'
import SignupScreen from '@/components/screens/SignupScreen'
import ForgotPasswordScreen from '@/components/screens/ForgotPasswordScreen'
import LeaveNoTraceScreen from '@/components/screens/LeaveNoTraceScreen'

import PlaceDetailScreen from '@/components/screens/PlaceDetailScreen'
import POIDetailScreen from '@/components/screens/POIDetailScreen'
import RatingsScreen from '@/components/screens/RatingsScreen'
import FiltersScreen, { type FilterOptions } from '@/components/screens/FiltersScreen'
import KVAnalyticsScreen from '@/components/screens/KVAnalyticsScreen'
import LocationPermissionPrompt from '@/components/LocationPermissionPrompt'

import MapAppSelectionModal from '@/components/MapAppSelectionModal'
import { useGeolocation } from '@/hooks/useGeolocation'
import { useMapDirections } from '@/hooks/useMapDirections'
import { type Place, type POI, type Taxonomy, type Designation, type Location, getPlaceById, searchAll } from '@/lib/data'
import { hasActiveFilters } from '@/lib/utils'

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useKV('isAuthenticated', false)
  const [authScreen, setAuthScreen] = useState<'landing' | 'login' | 'signup' | 'forgot-password'>('landing')
  const [showSignOutDialog, setShowSignOutDialog] = useState(false)
  const [currentScreen, setCurrentScreen] = useKV('currentScreen', 'home')
  const [appReady, setAppReady] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setAppReady(true), 100)
    return () => clearTimeout(timer)
  }, [])
  const [previousScreen, setPreviousScreen] = useKV<string | null>('previousScreen', null)
  const [selectedPlace, setSelectedPlace] = useKV<Place | null>('selectedPlace', null)
  const [selectedPOI, setSelectedPOI] = useKV<POI | null>('selectedPOI', null)
  const [ratingEntity, setRatingEntity] = useState<{ type: 'place' | 'poi', entity: Place | POI } | null>(null)
  const [selectedTaxonomy, setSelectedTaxonomy] = useKV<string | null>('selectedTaxonomy', null)
  const [selectedDesignation, setSelectedDesignation] = useKV<string | null>('selectedDesignation', null)
  const [profileActiveTab, setProfileActiveTab] = useKV('profileActiveTab', 'profile')
  const [filterSection, setFilterSection] = useKV<string | null>('filterSection', null)
  const [user, setUser] = useKV<{
    name: string
    firstName?: string
    lastName?: string
    email: string
    avatar: string | null
    joinDate: string
    bio?: string
  }>('currentUser', {
    name: 'Nature Explorer',
    email: 'explorer@example.com',
    avatar: null,
    joinDate: '2024-01-01',
    bio: ''
  })

  // Listen for KV analytics navigation event
  useEffect(() => {
    const handleKVAnalyticsNavigation = () => {
      setCurrentScreen('kv-analytics')
    }



    document.addEventListener('navigate-to-kv-analytics', handleKVAnalyticsNavigation)
    return () => {
      document.removeEventListener('navigate-to-kv-analytics', handleKVAnalyticsNavigation)
    }
  }, [setCurrentScreen])



  // Centralized favorites state management
  const [favoritePlaces, setFavoritePlaces] = useKV<string[]>('favoritePlaces', [])
  const [favoritePOIs, setFavoritePOIs] = useKV<string[]>('favoritePOIs', [])

  // Centralized saved/discovered state management
  const [savedPlaces, setSavedPlaces] = useKV<string[]>('savedPlaces', [])
  const [savedPOIs, setSavedPOIs] = useKV<string[]>('savedPOIs', [])
  const [discoveredPlaces, setDiscoveredPlaces] = useKV<string[]>('discoveredPlaces', [])
  const [discoveredPOIs, setDiscoveredPOIs] = useKV<string[]>('discoveredPOIs', [])

  // Search-related state at app level for persistence
  const [searchResults, setSearchResults] = useKV<{ places: Place[]; pois: POI[] }>('searchResults', { places: [], pois: [] })
  const [searchQuery, setSearchQuery] = useKV('searchQuery', '')
  const [searchViewMode, setSearchViewMode] = useKV<'map' | 'list'>('searchViewMode', 'list')
  const [contentType, setContentType] = useKV<'pois' | 'places' | 'both'>('contentType', 'both')
  
  const defaultSearchFilters: FilterOptions = {
    activities: [],
    amenities: [],
    designations: [],
    poiTypes: [],
    rating: null,
    accessibility: [],
    travel: {
      enabled: false,
      distanceMode: 'distance',
      distance: 25,
      driveTimeHours: 0.5
    },
    other: {
      petFriendly: false,
      freeEntry: false,
      familyFriendly: false,
      favorites: false,
      undiscovered: false,
      discovered: false,
      saved: false,
      savedAndDiscovered: false
    }
  }
  
  const [rawSearchFilters, setRawSearchFilters] = useKV<FilterOptions>('searchFilters', defaultSearchFilters)
  
  const searchFilters = useMemo(() => ({
    ...defaultSearchFilters,
    ...rawSearchFilters,
    travel: {
      ...defaultSearchFilters.travel,
      ...(rawSearchFilters?.travel || {})
    },
    other: {
      ...defaultSearchFilters.other,
      ...(rawSearchFilters?.other || {})
    }
  }), [rawSearchFilters])
  
  const setSearchFilters = useCallback((filters: FilterOptions | ((current: FilterOptions) => FilterOptions)) => {
    if (typeof filters === 'function') {
      setRawSearchFilters((current) => filters(current || defaultSearchFilters))
    } else {
      setRawSearchFilters(filters)
    }
  }, [])
  
  // User's manually selected location (from location search)
  const [selectedUserLocation, setSelectedUserLocation] = useKV<Location | null>('selectedUserLocation', null)
  
  // Track if user has explicitly cleared their location to show blank state
  const [hasExplicitlyClearedLocation, setHasExplicitlyClearedLocation] = useKV<boolean>('hasExplicitlyClearedLocation', false)

  // Favorites helper functions
  const isPlaceFavorite = useCallback((placeId: string): boolean => {
    return (favoritePlaces ?? []).includes(placeId)
  }, [favoritePlaces])

  const isPOIFavorite = useCallback((poiId: string): boolean => {
    return (favoritePOIs ?? []).includes(poiId)
  }, [favoritePOIs])

  const togglePlaceFavorite = useCallback((placeId: string) => {
    setFavoritePlaces((current = []) => {
      if (current.includes(placeId)) {
        return current.filter(id => id !== placeId)
      } else {
        return [...current, placeId]
      }
    })
  }, [setFavoritePlaces])

  const togglePOIFavorite = useCallback((poiId: string) => {
    setFavoritePOIs((current = []) => {
      if (current.includes(poiId)) {
        return current.filter(id => id !== poiId)
      } else {
        return [...current, poiId]
      }
    })
  }, [setFavoritePOIs])

  // Saved helper functions
  const isPlaceSaved = useCallback((placeId: string): boolean => {
    return (savedPlaces ?? []).includes(placeId)
  }, [savedPlaces])

  const isPOISaved = useCallback((poiId: string): boolean => {
    return (savedPOIs ?? []).includes(poiId)
  }, [savedPOIs])

  const togglePlaceSaved = useCallback((placeId: string) => {
    setSavedPlaces((current = []) => {
      if (current.includes(placeId)) {
        return current.filter(id => id !== placeId)
      } else {
        return [...current, placeId]
      }
    })
  }, [setSavedPlaces])

  const togglePOISaved = useCallback((poiId: string) => {
    setSavedPOIs((current = []) => {
      if (current.includes(poiId)) {
        return current.filter(id => id !== poiId)
      } else {
        return [...current, poiId]
      }
    })
  }, [setSavedPOIs])

  // Discovered helper functions
  const isPlaceDiscovered = useCallback((placeId: string): boolean => {
    return (discoveredPlaces ?? []).includes(placeId)
  }, [discoveredPlaces])

  const isPOIDiscovered = useCallback((poiId: string): boolean => {
    return (discoveredPOIs ?? []).includes(poiId)
  }, [discoveredPOIs])

  const togglePlaceDiscovered = useCallback((placeId: string) => {
    setDiscoveredPlaces((current = []) => {
      if (current.includes(placeId)) {
        return current.filter(id => id !== placeId)
      } else {
        return [...current, placeId]
      }
    })
  }, [setDiscoveredPlaces])

  const togglePOIDiscovered = useCallback((poiId: string) => {
    setDiscoveredPOIs((current = []) => {
      if (current.includes(poiId)) {
        return current.filter(id => id !== poiId)
      } else {
        return [...current, poiId]
      }
    })
  }, [setDiscoveredPOIs])

  const favoritesState = useMemo(() => ({
    favoritePlaces: favoritePlaces ?? [],
    favoritePOIs: favoritePOIs ?? [],
    isPlaceFavorite,
    isPOIFavorite,
    togglePlaceFavorite,
    togglePOIFavorite,
    // Saved state
    savedPlaces: savedPlaces ?? [],
    savedPOIs: savedPOIs ?? [],
    isPlaceSaved,
    isPOISaved,
    togglePlaceSaved,
    togglePOISaved,
    // Discovered state
    discoveredPlaces: discoveredPlaces ?? [],
    discoveredPOIs: discoveredPOIs ?? [],
    isPlaceDiscovered,
    isPOIDiscovered,
    togglePlaceDiscovered,
    togglePOIDiscovered
  }), [
    favoritePlaces, favoritePOIs, 
    isPlaceFavorite, isPOIFavorite, 
    togglePlaceFavorite, togglePOIFavorite,
    savedPlaces, savedPOIs,
    isPlaceSaved, isPOISaved,
    togglePlaceSaved, togglePOISaved,
    discoveredPlaces, discoveredPOIs,
    isPlaceDiscovered, isPOIDiscovered,
    togglePlaceDiscovered, togglePOIDiscovered
  ])

  // Location permission handling - centralized for the entire app
  // Only initialize geolocation if user is authenticated
  const { 
    latitude, 
    longitude, 
    loading: locationLoading, 
    error: locationError, 
    hasLocation, 
    permissionState, 
    shouldShowPrompt, 
    requestPermission
  } = useGeolocation({
    enableHighAccuracy: false,
    timeout: 5000,
    maximumAge: 300000,
    enabled: isAuthenticated ?? false
  })
  
  // Only use fallback if permission was explicitly denied or geolocation is unavailable
  const shouldUseFallback = permissionState === 'denied' || permissionState === 'unsupported' || locationError
  
  // Use manually selected location first, then actual location or fallback to Jacksonville, FL only when appropriate
  const userLocation = useMemo(() => {
    // If user manually selected a location, use that
    if (selectedUserLocation) {
      return {
        longitude: selectedUserLocation.longitude,
        latitude: selectedUserLocation.latitude
      }
    }
    
    // If user has explicitly cleared location, return null (blank state)
    if (hasExplicitlyClearedLocation) {
      return null
    }
    
    // Otherwise use geolocation if available
    if (hasLocation) {
      return {
        longitude: longitude!,
        latitude: latitude!
      }
    }
    
    if (shouldUseFallback) {
      return {
        longitude: -81.6557, // Jacksonville, FL fallback
        latitude: 30.3322
      }
    }
    
    return null
  }, [selectedUserLocation, hasExplicitlyClearedLocation, hasLocation, longitude, latitude, shouldUseFallback])

  // Device location (for center button) - always uses actual device location, not selected location
  const deviceLocation = useMemo(() => {
    // Use actual geolocation if available
    if (hasLocation) {
      return {
        longitude: longitude!,
        latitude: latitude!
      }
    }
    
    if (shouldUseFallback) {
      return {
        longitude: -81.6557, // Jacksonville, FL fallback
        latitude: 30.3322
      }
    }
    
    return null
  }, [hasLocation, longitude, latitude, shouldUseFallback])

  // Use persistent storage for tracking if user has been prompted for location
  const [hasSeenWelcomePrompt, setHasSeenWelcomePrompt] = useKV('hasSeenWelcomePrompt', false)
  const [showWelcomeLocationPrompt, setShowWelcomeLocationPrompt] = useState(false)
  const [showLocationConfirmation, setShowLocationConfirmation] = useState(false)

  // Show welcome location prompt immediately on app start for new users
  // Only show if user hasn't been prompted before AND doesn't already have location permission
  // AND this is truly a new session without cached location data
  // AND user is authenticated
  useEffect(() => {
    // Only process location prompts if user is authenticated
    if (!isAuthenticated) return
    
    // Only show welcome prompt if:
    // 1. We should show prompt (from geolocation hook)
    // 2. User hasn't seen welcome prompt before
    // 3. We don't have location data
    // 4. Permission state is 'prompt' (not granted/denied from previous session)
    // 5. We don't have a valid cached location from previous session
    const hasValidCachedData = userLocation !== null
    
    if (shouldShowPrompt && 
        !hasSeenWelcomePrompt && 
        !hasLocation && 
        permissionState === 'prompt' &&
        !hasValidCachedData) {
      setShowWelcomeLocationPrompt(true)
      setHasSeenWelcomePrompt(true)
    }
  }, [isAuthenticated, shouldShowPrompt, hasSeenWelcomePrompt, hasLocation, permissionState, userLocation, setHasSeenWelcomePrompt])

  // Track if user has already been shown the location confirmation to avoid repeating it
  // Only track this in session storage, not persistent storage - we only want to show it once per permission grant
  const [hasSeenLocationConfirmation, setHasSeenLocationConfirmation] = useState(false)
  const [previousPermissionState, setPreviousPermissionState] = useState<string | null>(null)
  const [isInitialLoad, setIsInitialLoad] = useState(true)

  // Map directions functionality
  const {
    handleGetDirections,
    showMapAppSelection,
    pendingDestination,
    handleMapAppSelection,
    handleCloseMapAppSelection
  } = useMapDirections(selectedUserLocation)
  
  // Mark initial load as complete after first render
  useEffect(() => {
    const timer = setTimeout(() => setIsInitialLoad(false), 100)
    return () => clearTimeout(timer)
  }, [])
  
  useEffect(() => {
    // Only show confirmation if:
    // 1. This is NOT the initial app load (avoid showing on startup)
    // 2. Permission state changes from non-granted to granted
    // 3. User has location data
    // 4. User hasn't seen confirmation in this session
    // 5. This is a real permission change, not initialization
    if (!isInitialLoad &&
        permissionState === 'granted' && 
        previousPermissionState !== null && // Ensure this isn't the first state update
        previousPermissionState !== 'granted' &&
        hasLocation &&
        !hasSeenLocationConfirmation) {
      setShowLocationConfirmation(true)
      setHasSeenLocationConfirmation(true) // Mark as seen to prevent future showings in this session
      // Auto-close after 3 seconds
      const timer = setTimeout(() => {
        setShowLocationConfirmation(false)
      }, 3000)
      return () => clearTimeout(timer)
    }
    
    // Always track previous permission state, but only after the first update
    if (previousPermissionState !== null || permissionState !== 'prompt') {
      setPreviousPermissionState(permissionState)
    }
  }, [isInitialLoad, permissionState, previousPermissionState, hasLocation, hasSeenLocationConfirmation])

  const handleLocationSelect = (location: Location) => {
    setSelectedUserLocation(location)
    setHasExplicitlyClearedLocation(false) // Reset clear flag when selecting a location
    // Optionally clear search query since user selected a location
    // setSearchQuery('')
  }

  const handleClearSelectedLocation = () => {
    // Clear manually selected location to blank state (not device location)
    setSelectedUserLocation(null)
    setHasExplicitlyClearedLocation(true) // Mark as explicitly cleared
    
    // Clear search results when location is cleared (unless there's other search criteria)
    if (!searchQuery.trim() && !selectedTaxonomy && !selectedDesignation && !hasActiveFilters(searchFilters)) {
      setSearchResults({ places: [], pois: [] })
    }
  }

  const handleUseCurrentLocation = () => {
    // Clear manually selected location to use geolocation
    setSelectedUserLocation(null)
    setHasExplicitlyClearedLocation(false) // Not explicitly cleared, just using device location
    
    // Clear search query when using current location
    setSearchQuery('')
    
    // Clear taxonomy and designation filters to show all results for current location
    setSelectedTaxonomy(null)
    setSelectedDesignation(null)
    
    // Load all results for the current location
    const results = searchAll('')
    setSearchResults(results)
    
    // Request permission if we don't have location access
    if (!hasLocation && permissionState === 'prompt') {
      requestPermission()
    }
  }

  const handleTaxonomySelect = (taxonomy: Taxonomy) => {
    // Clear all existing search state and filters
    setSearchQuery('')
    setSearchFilters({
      activities: [],
      amenities: [],
      designations: [],
      poiTypes: [taxonomy.id], // Apply the selected taxonomy to POI types filter
      rating: null,
      accessibility: [],
      other: {
        petFriendly: false,
        freeEntry: false,
        familyFriendly: false,
        favorites: false,
        discovered: false,
        saved: false,
        savedAndDiscovered: false
      }
    })
    setSelectedTaxonomy(taxonomy.id)
    setSelectedDesignation(null)
    setSearchViewMode('list') // Always show list view
    setCurrentScreen('search')
  }

  const handleDesignationSelect = (designation: Designation) => {
    // Clear all existing search state and filters
    setSearchQuery('')
    setSearchFilters({
      activities: [],
      amenities: [],
      designations: [designation.id], // Apply the selected designation to designations filter
      poiTypes: [],
      rating: null,
      accessibility: [],
      other: {
        petFriendly: false,
        freeEntry: false,
        familyFriendly: false,
        favorites: false,
        discovered: false,
        saved: false,
        savedAndDiscovered: false
      }
    })
    setSelectedDesignation(designation.id)
    setSelectedTaxonomy(null)
    setSearchViewMode('list') // Always show list view
    setCurrentScreen('search')
  }

  const handlePlaceSelect = (place: Place) => {
    // Track where we came from, including view mode for search screen and profile tab
    if (currentScreen === 'search') {
      setPreviousScreen(`search-${searchViewMode}`) // 'search-map' or 'search-list'
    } else if (currentScreen === 'profile') {
      setPreviousScreen(`profile-${profileActiveTab}`) // 'profile-favorites', 'profile-saved', etc.
    } else {
      setPreviousScreen(currentScreen)
    }
    setSelectedPlace(place)
    setCurrentScreen('place-detail')
    
    // Scroll to top when navigating to place detail
    setTimeout(() => {
      const mainElement = document.querySelector('main')
      if (mainElement) {
        mainElement.scrollTop = 0
      }
    }, 0)
  }

  const handlePOISelect = (poi: POI) => {
    // Track where we came from, including view mode for search screen and profile tab
    if (currentScreen === 'search') {
      setPreviousScreen(`search-${searchViewMode}`) // 'search-map' or 'search-list'
    } else if (currentScreen === 'profile') {
      setPreviousScreen(`profile-${profileActiveTab}`) // 'profile-favorites', 'profile-saved', etc.
    } else {
      setPreviousScreen(currentScreen)
    }
    setSelectedPOI(poi)
    setCurrentScreen('poi-detail')
    
    // Scroll to top when navigating to POI detail
    setTimeout(() => {
      const mainElement = document.querySelector('main')
      if (mainElement) {
        mainElement.scrollTop = 0
      }
    }, 0)
  }

  const handleBackFromPlace = () => {
    setSelectedPlace(null)
    // Navigate back to previous screen, handling search view mode and profile tabs
    const targetScreen = previousScreen || 'home'
    
    if (targetScreen.startsWith('search-')) {
      const viewMode = targetScreen.split('-')[1] as 'map' | 'list'
      setSearchViewMode(viewMode)
      setCurrentScreen('search')
    } else if (targetScreen.startsWith('profile-')) {
      const profileTab = targetScreen.split('-')[1]
      setProfileActiveTab(profileTab)
      setCurrentScreen('profile')
    } else {
      setCurrentScreen(targetScreen)
    }
    
    setPreviousScreen(null)
    
    // Don't clear search query or results when navigating back
  }

  const handleBackFromPOI = () => {
    setSelectedPOI(null)
    // Navigate back to previous screen, handling search view mode and profile tabs
    const targetScreen = previousScreen || 'home'
    
    if (targetScreen.startsWith('search-')) {
      const viewMode = targetScreen.split('-')[1] as 'map' | 'list'
      setSearchViewMode(viewMode)
      setCurrentScreen('search')
    } else if (targetScreen.startsWith('profile-')) {
      const profileTab = targetScreen.split('-')[1]
      setProfileActiveTab(profileTab)
      setCurrentScreen('profile')
    } else {
      setCurrentScreen(targetScreen)
    }
    
    setPreviousScreen(null)
    
    // Don't clear search query or results when navigating back
  }

  const handleNavigation = (screen: string) => {
    // Don't allow navigation away from filters screen via bottom nav
    if (currentScreen === 'filters') {
      return
    }
    
    // Reset filters and view mode when navigating to search from nav bar
    if (screen === 'search') {
      setSelectedTaxonomy(null)
      setSelectedDesignation(null)
      setSearchViewMode('list') // Always default to list view when navigating to search
    }
    
    setCurrentScreen(screen)
  }

  const handleMapCenterOnLocation = useCallback(() => {
    // This function can be used to trigger any additional logic when centering on location
    console.log('Centering on user location')
  }, [])

  const handleSurpriseMe = (place: Place) => {
    // Set previous screen to home to ensure back navigation returns to home
    setPreviousScreen('home')
    setSelectedPlace(place)
    setCurrentScreen('place-detail')
  }

  const handlePlaceSelectFromPOI = (placeId: string) => {
    const place = getPlaceById(placeId)
    if (place) {
      setPreviousScreen(currentScreen) // Track where we came from
      setSelectedPlace(place)
      setSelectedPOI(null)
      setCurrentScreen('place-detail')
    }
  }

  const handleNavigateToMapWithPlace = (place: Place) => {
    // Set the place as search result to focus the map on it
    setSearchResults({ places: [place], pois: [] })
    setSearchQuery('') // Clear search query
    setSelectedPlace(place) // Keep place selected for potential navigation
    
    // Clear any previous location state that might interfere with centering
    setSelectedUserLocation(null)
    setHasExplicitlyClearedLocation(false)
    
    setSearchViewMode('map') // Switch to map view
    setCurrentScreen('search') // Navigate to search screen
  }

  const handleNavigateToMapWithPOI = (poi: POI) => {
    // Set the POI as search result to focus the map on it
    setSearchResults({ places: [], pois: [poi] })
    setSearchQuery('')
    setSelectedPOI(poi)
    
    // Clear any previous location state that might interfere with centering
    setSelectedUserLocation(null)
    setHasExplicitlyClearedLocation(false)
    
    setSearchViewMode('map')
    setCurrentScreen('search')
  }

  const handleLoginSuccess = (userData: {
    firstName: string
    lastName: string
    displayName: string
    email: string
  }) => {
    setUser({
      name: userData.displayName,
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      avatar: null,
      joinDate: new Date().toISOString(),
      bio: ''
    })
    setIsAuthenticated(true)
    setAuthScreen('landing')
  }

  const handleSignupSuccess = (userData: {
    firstName: string
    lastName: string
    displayName: string
    email: string
  }) => {
    setUser({
      name: userData.displayName,
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      avatar: null,
      joinDate: new Date().toISOString(),
      bio: ''
    })
    setIsAuthenticated(true)
    setAuthScreen('landing')
  }

  const handleSignOut = () => {
    setShowSignOutDialog(true)
  }

  const handleConfirmSignOut = () => {
    setUser({
      name: 'Nature Explorer',
      email: 'explorer@example.com',
      avatar: null,
      joinDate: '2024-01-01',
      bio: ''
    })
    setIsAuthenticated(false)
    setShowSignOutDialog(false)
    setAuthScreen('landing')
    setCurrentScreen('home')
  }

  const handleShowPlaceRatings = (place: Place) => {
    setPreviousScreen(currentScreen)
    setRatingEntity({ type: 'place', entity: place })
    setCurrentScreen('ratings')
  }

  const handleShowPOIRatings = (poi: POI) => {
    setPreviousScreen(currentScreen)
    setRatingEntity({ type: 'poi', entity: poi })
    setCurrentScreen('ratings')
  }

  const handleBackFromRatings = () => {
    setRatingEntity(null)
    const targetScreen = previousScreen || 'home'
    setCurrentScreen(targetScreen)
    setPreviousScreen(null)
  }

  if (!appReady) {
    return (
      <div className="h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    if (authScreen === 'login') {
      return (
        <TooltipProvider>
          <div className="h-screen bg-background flex flex-col overflow-hidden">
            <LoginScreen 
              onBack={() => setAuthScreen('landing')} 
              onLoginSuccess={handleLoginSuccess}
              onForgotPassword={() => setAuthScreen('forgot-password')}
            />
            <Toaster />
          </div>
        </TooltipProvider>
      )
    }

    if (authScreen === 'signup') {
      return (
        <TooltipProvider>
          <div className="h-screen bg-background flex flex-col overflow-hidden">
            <SignupScreen 
              onBack={() => setAuthScreen('landing')} 
              onSignupSuccess={handleSignupSuccess}
            />
            <Toaster />
          </div>
        </TooltipProvider>
      )
    }

    if (authScreen === 'forgot-password') {
      return (
        <TooltipProvider>
          <div className="h-screen bg-background flex flex-col overflow-hidden">
            <ForgotPasswordScreen 
              onBack={() => setAuthScreen('login')}
            />
            <Toaster />
          </div>
        </TooltipProvider>
      )
    }

    return (
      <TooltipProvider>
        <div className="h-screen bg-background flex flex-col overflow-hidden">
          <LandingScreen 
            onLogin={() => setAuthScreen('login')}
            onSignup={() => setAuthScreen('signup')}
          />
          <Toaster />
        </div>
      </TooltipProvider>
    )
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen 
          onPlaceSelect={handlePlaceSelect} 
          onTaxonomySelect={handleTaxonomySelect}
          onDesignationSelect={handleDesignationSelect}
          onNavigateToSearch={() => {
            setSearchViewMode('list') // Reset to list view when navigating from home search
            setCurrentScreen('search')
          }}
          onNavigateToMapWithPlace={handleNavigateToMapWithPlace}
          onSurpriseMe={handleSurpriseMe}
          onNavigateToFilters={(section) => {
            setPreviousScreen('home') // Track that we came from home
            setFilterSection(section)
            setCurrentScreen('filters')
          }}
          onNavigateToProfile={(tab) => {
            setProfileActiveTab(tab)
            setCurrentScreen('profile')
          }}
          favoritesState={favoritesState}
        />
      case 'search':
        return <SearchScreen 
          onPlaceSelect={handlePlaceSelect} 
          onPOISelect={handlePOISelect}
          onLocationSelect={handleLocationSelect}
          onClearSelectedLocation={handleClearSelectedLocation}
          onUseCurrentLocation={handleUseCurrentLocation}
          taxonomyFilter={selectedTaxonomy ?? undefined}
          designationFilter={selectedDesignation ?? undefined}
          userLocation={userLocation}
          selectedUserLocation={selectedUserLocation}
          hasExplicitlyClearedLocation={hasExplicitlyClearedLocation}
          locationLoading={locationLoading}
          locationError={locationError}
          hasLocation={hasLocation}
          permissionState={permissionState}
          shouldShowPrompt={shouldShowPrompt}
          requestPermission={requestPermission}
          searchResults={searchResults ?? { places: [], pois: [] }}
          setSearchResults={setSearchResults}
          searchQuery={searchQuery ?? ''}
          setSearchQuery={setSearchQuery}
          searchViewMode={searchViewMode ?? "list"}
          setSearchViewMode={setSearchViewMode}
          searchFilters={searchFilters ?? {
            activities: [],
            amenities: [],
            designations: [],
            poiTypes: [],
            rating: null,
            accessibility: [],
            other: {
              petFriendly: false,
              freeEntry: false,
              familyFriendly: false,
              favorites: false,
              undiscovered: false,
              discovered: false,
              saved: false,
              savedAndDiscovered: false
            }
          }}
          setSearchFilters={setSearchFilters}
          contentType={contentType ?? "both"}
          setContentType={setContentType}
          onShowFilters={() => {
            setPreviousScreen('search') // Track that we came from search
            setCurrentScreen('filters')
          }}
          onClearTaxonomyFilter={() => setSelectedTaxonomy(null)}
          onClearDesignationFilter={() => setSelectedDesignation(null)}
          favoritesState={favoritesState}
        />
      case 'gear':
        return <GearScreen />

      case 'accomplishments':
        return <AccomplishmentsScreen 
          onPlaceSelect={handlePlaceSelect}
          onPOISelect={handlePOISelect}
        />
      case 'profile':
        return <ProfileScreen 
          onPlaceSelect={handlePlaceSelect}
          onPOISelect={handlePOISelect}
          onSignOut={handleSignOut}
          onNavigateToLeaveNoTrace={() => {
            setPreviousScreen('profile')
            setCurrentScreen('leave-no-trace')
          }}
        />
      case 'leave-no-trace':
        return <LeaveNoTraceScreen 
          onBack={() => {
            const targetScreen = previousScreen || 'profile'
            setCurrentScreen(targetScreen)
            setPreviousScreen(null)
          }}
        />
      case 'kv-analytics':
        return <KVAnalyticsScreen onBack={() => setCurrentScreen('profile')} />
      case 'filters':
        return <FiltersScreen 
          onBack={() => {
            setFilterSection(null)
            // Navigate back to the screen we came from (either 'home' or 'search')
            const targetScreen = previousScreen || 'search'
            setCurrentScreen(targetScreen)
            setPreviousScreen(null) // Clear previous screen tracking
          }}
          onApplyFilters={(filters) => setSearchFilters(filters)}
          currentFilters={searchFilters}
          targetSection={filterSection ?? undefined}
        />
      case 'ratings':
        return ratingEntity ? (
          <RatingsScreen
            entityId={ratingEntity.entity.id}
            entityType={ratingEntity.type}
            entityName={ratingEntity.entity.name}
            currentRating={ratingEntity.entity.rating}
            onBack={handleBackFromRatings}
          />
        ) : null
      case 'place-detail':
        return selectedPlace ? (
          <PlaceDetailScreen 
            place={selectedPlace} 
            onBack={handleBackFromPlace} 
            onPOISelect={handlePOISelect}
            onGetDirections={handleGetDirections}
            onNavigateToMapWithPlace={handleNavigateToMapWithPlace}
            onShowRatings={handleShowPlaceRatings}
            favoritesState={favoritesState}
          />
        ) : <HomeScreen 
          onPlaceSelect={handlePlaceSelect} 
          onTaxonomySelect={handleTaxonomySelect}
          onDesignationSelect={handleDesignationSelect}
          onNavigateToSearch={() => {
            setSearchViewMode('list')
            setCurrentScreen('search')
          }}
          onNavigateToMapWithPlace={handleNavigateToMapWithPlace}
          onSurpriseMe={handleSurpriseMe}
          onNavigateToFilters={(section) => {
            setFilterSection(section)
            setCurrentScreen('filters')
          }}
          onNavigateToProfile={(tab) => {
            setProfileActiveTab(tab)
            setCurrentScreen('profile')
          }}
          favoritesState={favoritesState}
        />
      case 'poi-detail':
        return selectedPOI ? (
          <POIDetailScreen 
            poi={selectedPOI} 
            onBack={handleBackFromPOI}
            onPlaceSelect={handlePlaceSelectFromPOI}
            onGetDirections={handleGetDirections}
            onNavigateToMapWithPOI={handleNavigateToMapWithPOI}
            onShowRatings={handleShowPOIRatings}
            favoritesState={favoritesState}
          />
        ) : <HomeScreen 
          onPlaceSelect={handlePlaceSelect} 
          onTaxonomySelect={handleTaxonomySelect}
          onDesignationSelect={handleDesignationSelect}
          onNavigateToSearch={() => {
            setSearchViewMode('list')
            setCurrentScreen('search')
          }}
          onNavigateToMapWithPlace={handleNavigateToMapWithPlace}
          onSurpriseMe={handleSurpriseMe}
          onNavigateToFilters={(section) => {
            setPreviousScreen('home') // Track that we came from home
            setFilterSection(section)
            setCurrentScreen('filters')
          }}
          onNavigateToProfile={(tab) => {
            setProfileActiveTab(tab)
            setCurrentScreen('profile')
          }}
          favoritesState={favoritesState}
        />
      default:
        return <HomeScreen 
          onPlaceSelect={handlePlaceSelect} 
          onTaxonomySelect={handleTaxonomySelect}
          onDesignationSelect={handleDesignationSelect}
          onNavigateToSearch={() => {
            setSearchViewMode('list')
            setCurrentScreen('search')
          }}
          onNavigateToMapWithPlace={handleNavigateToMapWithPlace}
          onSurpriseMe={handleSurpriseMe}
          onNavigateToFilters={(section) => {
            setPreviousScreen('home') // Track that we came from home
            setFilterSection(section)
            setCurrentScreen('filters')
          }}
          onNavigateToProfile={(tab) => {
            setProfileActiveTab(tab)
            setCurrentScreen('profile')
          }}
          favoritesState={favoritesState}
        />
    }
  }

  return (
    <TooltipProvider>
      <div className="h-screen bg-background flex flex-col overflow-hidden" data-app-navigation>
      {/* Header - Hide on leave-no-trace screen */}
      {currentScreen !== 'leave-no-trace' && (
        <header className="bg-primary text-primary-foreground p-1.5 shadow-lg flex-shrink-0 z-40">
          <div className="flex items-center justify-between max-w-md mx-auto">
            <div className="flex items-center gap-2">
              <Compass size={18} weight="bold" />
              <h1 className="text-base font-bold">Easy Outdoors FL</h1>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentScreen('profile')}
              className="text-primary-foreground hover:bg-primary/80 h-7 w-7 p-0"
          >
            <User size={14} />
          </Button>
        </div>
      </header>
      )}

      {/* Main Content */}
      <main className={`flex-1 w-full max-w-md mx-auto ${currentScreen === 'search' ? 'overflow-hidden' : 'overflow-y-auto'} relative`}>
        {renderScreen()}
        
        {/* Conditionally render SearchMapView only when needed */}
        {currentScreen === 'search' && searchViewMode === 'map' && (
          <div className="absolute inset-0 z-20">
            <SearchMapView
              searchResults={searchResults ?? { places: [], pois: [] }}
              searchQuery={searchQuery ?? ''}
              onPlaceSelect={handlePlaceSelect}
              onPOISelect={handlePOISelect}
              userLocation={userLocation}
              deviceLocation={deviceLocation}
              selectedUserLocation={selectedUserLocation}
              locationLoading={locationLoading}
              locationError={locationError}
              hasLocation={hasLocation}
              onCenterOnLocation={handleMapCenterOnLocation}
              onBackToList={() => setSearchViewMode('list')}
              onShowFilters={() => {
                setPreviousScreen('search')
                setCurrentScreen('filters')
              }}
              searchFilters={searchFilters}
              setSearchFilters={setSearchFilters}
              contentType={contentType}
              setContentType={setContentType}
              onClearTaxonomyFilter={() => setSelectedTaxonomy(null)}
              onClearDesignationFilter={() => setSelectedDesignation(null)}
              visible={true}
              favoritesState={favoritesState}
            />
          </div>
        )}
      </main>

      {/* Bottom Navigation - Hide on filters screen, KV analytics, ratings, and leave-no-trace */}
      {currentScreen !== 'filters' && currentScreen !== 'kv-analytics' && currentScreen !== 'ratings' && currentScreen !== 'leave-no-trace' && (
        <div className="flex-shrink-0">
          <Navigation currentScreen={currentScreen ?? 'home'} setCurrentScreen={handleNavigation} onNavigate={() => {}} />
        </div>
      )}

      {/* Welcome Location Permission Prompt */}
      <LocationPermissionPrompt
        isOpen={showWelcomeLocationPrompt}
        onClose={() => setShowWelcomeLocationPrompt(false)}
        onEnableLocation={() => {
          requestPermission()
          setShowWelcomeLocationPrompt(false)
        }}
        permissionState={permissionState}
        error={locationError}
      />

      {/* Location Confirmation Dialog - only show immediately after granting permission */}
      <LocationPermissionPrompt
        isOpen={showLocationConfirmation}
        onClose={() => setShowLocationConfirmation(false)}
        onEnableLocation={() => {}}
        permissionState="granted"
        error={null}
      />

      {/* Map App Selection Modal */}
      <MapAppSelectionModal
        isOpen={showMapAppSelection}
        onClose={handleCloseMapAppSelection}
        onSelectApp={handleMapAppSelection}
        destinationName={pendingDestination?.name || ''}
      />

      {/* Sign Out Confirmation Dialog */}
      <AlertDialog open={showSignOutDialog} onOpenChange={setShowSignOutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign Out</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to sign out? You'll need to sign in again to access your account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmSignOut}>
              Sign Out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Toast notifications */}
      <Toaster />
      </div>
    </TooltipProvider>
  )
}