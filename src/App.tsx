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
  // Using useState instead of useKV to avoid potential hook issues during initialization
  const [currentScreen, setCurrentScreen] = useState('home')
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null)
  const [selectedTaxonomy, setSelectedTaxonomy] = useState<string | null>(null)
  const [selectedDesignation, setSelectedDesignation] = useState<string | null>(null)
  const [user, setUser] = useState<any>(null)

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
        />
      default:
        return <HomeScreen 
          onPlaceSelect={handlePlaceSelect} 
          onTaxonomySelect={handleTaxonomySelect}
          onDesignationSelect={handleDesignationSelect}
        />
    }
  }

  return (
    <div className="h-screen bg-white flex flex-col overflow-hidden" style={{ backgroundColor: 'white', color: 'black' }}>
      {/* Header */}
      <header className="bg-green-600 text-white p-4 shadow-lg flex-shrink-0 z-40" style={{ backgroundColor: '#059669', color: 'white' }}>
        <div className="flex items-center justify-between max-w-md mx-auto">
          <div className="flex items-center gap-2">
            <Compass size={24} weight="bold" />
            <h1 className="text-xl font-bold">Easy Outdoors FL</h1>
          </div>
          {user && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentScreen('profile')}
              className="text-primary-foreground hover:bg-primary/80"
            >
              <User size={20} />
            </Button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 w-full overflow-y-auto ${currentScreen === 'map' ? 'max-w-none p-0' : 'max-w-md mx-auto'}`}>
        {renderScreen()}
      </main>

      {/* Bottom Navigation */}
      <div className="flex-shrink-0">
        <Navigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} onNavigate={handleNavigation} />
      </div>
    </div>
  )
}