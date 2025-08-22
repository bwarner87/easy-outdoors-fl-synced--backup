import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  MapPin, 
  Compass, 
  Search, 
  User, 
  Backpack, 
  Trophy,
  Sun,
  Navigation as NavigationIcon,
  Heart,
  Star,
  Camera,
  Filter
} from '@phosphor-icons/react'
import Navigation from '@/components/Navigation'
import HomeScreen from '@/components/screens/HomeScreen'
import SearchScreen from '@/components/screens/SearchScreen'
import MapScreen from '@/components/screens/MapScreen'
import ProfileScreen from '@/components/screens/ProfileScreen'
import GearScreen from '@/components/screens/GearScreen'
import AccomplishmentsScreen from '@/components/screens/AccomplishmentsScreen'
import PlaceDetailScreen from '@/components/screens/PlaceDetailScreen'
import POIDetailScreen from '@/components/screens/POIDetailScreen'
import { type Place, type POI, type Taxonomy, type Designation, getPlaceById } from '@/lib/data'

export default function App() {
  const [currentScreen, setCurrentScreen] = useKV('currentScreen', 'home')
  const [selectedPlace, setSelectedPlace] = useKV<Place | null>('selectedPlace', null)
  const [selectedPOI, setSelectedPOI] = useKV<POI | null>('selectedPOI', null)
  const [selectedTaxonomy, setSelectedTaxonomy] = useKV<string | null>('selectedTaxonomy', null)
  const [selectedDesignation, setSelectedDesignation] = useKV<string | null>('selectedDesignation', null)
  const [user, setUser] = useKV('currentUser', {
    name: 'Nature Explorer',
    email: 'explorer@example.com',
    avatar: null,
    joinDate: '2024-01-01'
  })

  const handleTaxonomySelect = (taxonomy: Taxonomy) => {
    setSelectedTaxonomy(taxonomy.id)
    setSelectedDesignation(null) // Clear designation filter
    setCurrentScreen('search')
  }

  const handleDesignationSelect = (designation: Designation) => {
    setSelectedDesignation(designation.id)
    setSelectedTaxonomy(null) // Clear taxonomy filter
    setCurrentScreen('search')
  }

  const handlePlaceSelect = (place: Place) => {
    setSelectedPlace(place)
    setCurrentScreen('place-detail')
  }

  const handlePOISelect = (poi: POI) => {
    setSelectedPOI(poi)
    setCurrentScreen('poi-detail')
  }

  const handleBackFromPOI = () => {
    setSelectedPOI(null)
    setCurrentScreen('home')
  }

  const handleNavigation = (screen: string) => {
    // Reset filters when navigating to search from nav bar
    if (screen === 'search') {
      setSelectedTaxonomy(null)
      setSelectedDesignation(null)
    }
  }

  const handlePlaceSelectFromPOI = (placeId: string) => {
    const place = getPlaceById(placeId)
    if (place) {
      setSelectedPlace(place)
      setSelectedPOI(null)
      setCurrentScreen('place-detail')
    }
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen 
          onPlaceSelect={handlePlaceSelect} 
          onTaxonomySelect={handleTaxonomySelect}
          onDesignationSelect={handleDesignationSelect}
          onNavigateToSearch={() => setCurrentScreen('search')}
        />
      case 'search':
        return <SearchScreen 
          onPlaceSelect={handlePlaceSelect} 
          onPOISelect={handlePOISelect} 
          taxonomyFilter={selectedTaxonomy}
          designationFilter={selectedDesignation}
        />
      case 'map':
        return <MapScreen />
      case 'gear':
        return <GearScreen />
      case 'accomplishments':
        return <AccomplishmentsScreen />
      case 'profile':
        return <ProfileScreen />
      case 'place-detail':
        return selectedPlace ? (
          <PlaceDetailScreen 
            place={selectedPlace} 
            onBack={() => setCurrentScreen('home')} 
            onPOISelect={handlePOISelect}
          />
        ) : <HomeScreen 
          onPlaceSelect={handlePlaceSelect} 
          onTaxonomySelect={handleTaxonomySelect}
          onDesignationSelect={handleDesignationSelect}
          onNavigateToSearch={() => setCurrentScreen('search')}
        />
      case 'poi-detail':
        return selectedPOI ? (
          <POIDetailScreen 
            poi={selectedPOI} 
            onBack={handleBackFromPOI}
            onPlaceSelect={handlePlaceSelectFromPOI}
          />
        ) : <HomeScreen 
          onPlaceSelect={handlePlaceSelect} 
          onTaxonomySelect={handleTaxonomySelect}
          onDesignationSelect={handleDesignationSelect}
          onNavigateToSearch={() => setCurrentScreen('search')}
        />
      default:
        return <HomeScreen 
          onPlaceSelect={handlePlaceSelect} 
          onTaxonomySelect={handleTaxonomySelect}
          onDesignationSelect={handleDesignationSelect}
          onNavigateToSearch={() => setCurrentScreen('search')}
        />
    }
  }

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Header */}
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

      {/* Main Content */}
      <main className={`flex-1 w-full ${currentScreen === 'map' ? 'max-w-none p-0 h-full' : 'max-w-md mx-auto overflow-y-auto'}`}>
        {renderScreen()}
      </main>

      {/* Bottom Navigation */}
      <div className="flex-shrink-0">
        <Navigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} onNavigate={handleNavigation} />
      </div>
    </div>
  )
}