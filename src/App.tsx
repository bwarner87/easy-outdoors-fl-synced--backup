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
import { type Place } from '@/lib/data'

export default function App() {
  const [currentScreen, setCurrentScreen] = useKV('currentScreen', 'home')
  const [selectedPlace, setSelectedPlace] = useKV<Place | null>('selectedPlace', null)
  const [user, setUser] = useKV('currentUser', null)

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen onPlaceSelect={(place) => {
          setSelectedPlace(place)
          setCurrentScreen('place-detail')
        }} />
      case 'search':
        return <SearchScreen />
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
          />
        ) : <HomeScreen onPlaceSelect={(place) => {
          setSelectedPlace(place)
          setCurrentScreen('place-detail')
        }} />
      default:
        return <HomeScreen onPlaceSelect={(place) => {
          setSelectedPlace(place)
          setCurrentScreen('place-detail')
        }} />
    }
  }

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-4 shadow-lg flex-shrink-0 z-40">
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
      <main className={`flex-1 w-full overflow-y-auto ${currentScreen === 'map' || currentScreen === 'place-detail' ? 'max-w-none p-0' : 'max-w-md mx-auto'}`}>
        {renderScreen()}
      </main>

      {/* Bottom Navigation */}
      {currentScreen !== 'place-detail' && (
        <div className="flex-shrink-0">
          <Navigation currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} />
        </div>
      )}
    </div>
  )
}