import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import { 
  MapPin, 
  MapPinLine,
  Sun, 
  Star, 
  NavigationArrow,
  Sparkle,
  ArrowRight,
  MagnifyingGlass,
  MagicWand,
  Mountains,
  Park,
  PersonSimpleHike
} from '@phosphor-icons/react'
import TaxonomyAvatarCard from '@/components/TaxonomyAvatarCard'
import DesignationAvatarCard from '@/components/DesignationAvatarCard'
import FavoriteButton from '@/components/FavoriteButton'
import SavedDiscoveredButton from '@/components/SavedDiscoveredButton'
import { useDragToScroll } from '@/hooks/useDragToScroll'
import { useSavedDiscovered } from '@/hooks/useSavedDiscovered'
import { 
  getRecommendations, 
  getNearbyPlaces, 
  getTaxonomiesWithCounts, 
  getDesignationsWithCounts, 
  searchAll,
  samplePlaces,
  getPOIsForPlace,
  type Place, 
  type Taxonomy, 
  type Designation 
} from '@/lib/data'
import cardImagePlaceholder from '@/assets/images/card_image_placeholder.jpg'

interface FavoritesState {
  isPlaceFavorite: (placeId: string) => boolean
  isPOIFavorite: (poiId: string) => boolean
  togglePlaceFavorite: (placeId: string) => void
  togglePOIFavorite: (poiId: string) => void
  savedPlaces: string[]
  savedPOIs: string[]
  discoveredPlaces: string[]
  discoveredPOIs: string[]
  isPlaceSaved: (placeId: string) => boolean
  isPOISaved: (poiId: string) => boolean
  isPlaceDiscovered: (placeId: string) => boolean
  isPOIDiscovered: (poiId: string) => boolean
  togglePlaceSaved: (placeId: string) => void
  togglePOISaved: (poiId: string) => void
  togglePlaceDiscovered: (placeId: string) => void
  togglePOIDiscovered: (poiId: string) => void
}

interface HomeScreenProps {
  onPlaceSelect: (place: Place) => void
  onTaxonomySelect?: (taxonomy: Taxonomy) => void
  onDesignationSelect?: (designation: Designation) => void
  onNavigateToSearch?: () => void
  onNavigateToMapWithPlace?: (place: Place) => void
  onSurpriseMe?: (place: Place) => void
  onNavigateToFilters?: (section: string) => void
  onNavigateToProfile?: (tab: string) => void
  favoritesState: FavoritesState
}

export default function HomeScreen({ onPlaceSelect, onTaxonomySelect, onDesignationSelect, onNavigateToSearch, onNavigateToMapWithPlace, onSurpriseMe, onNavigateToFilters, onNavigateToProfile, favoritesState }: HomeScreenProps) {
  const [userPreferences] = useKV('userPreferences', {
    activities: ['hiking', 'photography'],
    travelEnabled: false,
    distanceMode: 'distance' as 'distance' | 'time',
    distance: 25,
    driveTimeHours: 0,
    driveTimeMinutes: 30,
    accessibility: false,
    pets: 1,
    kids: 0
  })
  const [recommendations, setRecommendations] = useState([])
  const [nearbyPlaces, setNearbyPlaces] = useState([])
  const [taxonomies, setTaxonomies] = useState([])
  const [designations, setDesignations] = useState([])
  const [weather] = useKV('currentWeather', {
    temp: 78,
    condition: 'Sunny',
    location: 'Gainesville, FL'
  })

  // Create drag-to-scroll instances for each horizontal list
  const forYouDragProps = useDragToScroll()
  const nearbyDragProps = useDragToScroll()
  const taxonomiesDragProps = useDragToScroll()
  const designationsDragProps = useDragToScroll()

  // Hook for saved/discovered state management
  const { cyclePlaceState } = useSavedDiscovered(favoritesState)

  useEffect(() => {
    setRecommendations(getRecommendations(userPreferences))
    setNearbyPlaces(getNearbyPlaces())
    setTaxonomies(getTaxonomiesWithCounts())
    setDesignations(getDesignationsWithCounts())
  }, [userPreferences])

  const handleSearchClick = () => {
    if (onNavigateToSearch) {
      onNavigateToSearch()
    }
  }

  const handleSurpriseMe = () => {
    // Get all available places
    const allPlaces = samplePlaces
    if (allPlaces.length === 0) return
    
    // Select a random place
    const randomIndex = Math.floor(Math.random() * allPlaces.length)
    const randomPlace = allPlaces[randomIndex]
    
    // Call the surprise me handler which will track navigation properly
    if (onSurpriseMe) {
      onSurpriseMe(randomPlace)
    }
  }

  const countPOIsInPlace = (place: Place): number => {
    const pois = getPOIsForPlace(place.id)
    return pois.length
  }

  const countDesignationsInPlace = (place: Place): number => {
    return (place.designations || []).length
  }

  const getPlaceDesignations = (place: Place): string[] => {
    return place.designations || []
  }

  // Custom PlaceCard component for new design
  const PlaceCard = ({ place }: { place: Place }) => {
    const poiCount = countPOIsInPlace(place)
    const designationCount = countDesignationsInPlace(place)
    const activityCount = place.activities.length
    const placeDesignations = getPlaceDesignations(place)

    const handleMapPinClick = (e: React.MouseEvent) => {
      e.stopPropagation() // Prevent card click
      if (onNavigateToMapWithPlace) {
        onNavigateToMapWithPlace(place)
      }
    }

    const handleCardClick = (e: React.MouseEvent) => {
      // Check if click was on a control element (buttons, etc)
      const target = e.target as HTMLElement
      if (target.closest('button') || target.closest('[data-prevent-card-click="true"]')) {
        return // Don't navigate if clicking on controls
      }
      onPlaceSelect(place)
    }

    return (
      <Card 
        className="cursor-pointer hover:shadow-md transition-shadow h-48 w-60 flex-shrink-0 overflow-hidden select-none p-0" 
        onClick={handleCardClick}
      >
        <CardContent className="p-0 h-full flex flex-col relative">
          {/* Image Section - Absolute positioned to start from very top */}
          <div className="absolute top-0 left-0 right-0 bg-muted overflow-hidden" style={{ height: '50%' }}>
            <img 
              src={cardImagePlaceholder} 
              alt={place.name}
              className="w-full h-full object-cover block"
              draggable={false}
            />
            {/* Overlay Icons */}
            <div className="absolute top-2 right-2 flex gap-1" data-prevent-card-click="true">
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-6 w-6 p-0 bg-white/80 hover:bg-white/90"
                onClick={handleMapPinClick}
              >
                <MapPinLine size={12} />
              </Button>
              <SavedDiscoveredButton
                isSaved={favoritesState.isPlaceSaved(place.id)}
                isDiscovered={favoritesState.isPlaceDiscovered(place.id)}
                onToggle={() => cyclePlaceState(place.id)}
                className="bg-white/80 hover:bg-white/90"
              />
              <FavoriteButton 
                type="place"
                id={place.id}
                size={12}
                className="h-6 w-6 p-0 bg-white/80 hover:bg-white/90"
                favoritesState={favoritesState}
              />
            </div>
          </div>

          {/* Content Section - absolutely positioned under the image to avoid extra margin/overflow */}
          <div className="absolute left-0 right-0 top-1/2 bottom-0 px-3 pb-2 pt-1 flex flex-col justify-between overflow-hidden">
            {/* Title - reduced minHeight and bottom margin so it sits just under the image */}
            <h4 className="font-semibold text-sm leading-tight mb-1 line-clamp-2" style={{ minHeight: '2rem' }}>{place.name}</h4>
 
             {/* Bottom Section */}
             <div>
              <div className="bg-background rounded p-1">
                 {/* Single row with counts and rating */}
                 <div className="flex items-center justify-between">
                   {/* Counts */}
                   <div className="flex gap-2 text-sm text-muted-foreground items-center">
                     <Tooltip>
                       <TooltipTrigger asChild>
                         <div className="flex items-center gap-1 cursor-help">
                           <MapPin size={14} />
                           <span>{poiCount}</span>
                         </div>
                       </TooltipTrigger>
                       <TooltipContent>
                         <p>Points of Interest</p>
                       </TooltipContent>
                     </Tooltip>
                     <span>|</span>
                     <Tooltip>
                       <TooltipTrigger asChild>
                         <div className="flex items-center gap-1 cursor-help">
                           <Park size={14} />
                           <span>{designationCount}</span>
                         </div>
                       </TooltipTrigger>
                       <TooltipContent>
                         <p>Designations</p>
                       </TooltipContent>
                     </Tooltip>
                     <span>|</span>
                     <Tooltip>
                       <TooltipTrigger asChild>
                         <div className="flex items-center gap-1 cursor-help">
                           <PersonSimpleHike size={14} />
                           <span>{activityCount}</span>
                         </div>
                       </TooltipTrigger>
                       <TooltipContent>
                         <p>Activities</p>
                       </TooltipContent>
                     </Tooltip>
                   </div>
                   
                   {/* Rating - Right aligned */}
                   <Tooltip>
                     <TooltipTrigger asChild>
                       <div className="flex items-center gap-1 cursor-help">
                         <Star size={14} className="fill-current text-yellow-500" />
                         <span className="text-sm font-medium">{place.rating}</span>
                       </div>
                     </TooltipTrigger>
                     <TooltipContent>
                       <p>Rating</p>
                     </TooltipContent>
                   </Tooltip>
                 </div>
               </div>
             </div>
           </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Welcome Banner with Search */}
      <Card className="bg-gradient-to-r from-primary to-secondary text-primary-foreground rounded-none">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold mb-1">Good morning, Explorer!</h2>
              <p className="text-sm text-primary-foreground/80">Perfect weather for outdoor adventures</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 mb-1">
                <Sun size={18} />
                <span className="font-semibold">{weather.temp}°F</span>
              </div>
              <p className="text-xs text-primary-foreground/80">{weather.condition}</p>
            </div>
          </div>
          
          {/* Search Bar */}
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSearchClick}
                className="absolute left-1 top-1/2 transform -translate-y-1/2 z-10 h-8 w-8 p-0 hover:bg-white/20"
              >
                <MagnifyingGlass size={16} className="text-white" />
              </Button>
              <Input
                placeholder="Search for locations, features, designations..."
                className="pl-9 bg-white/10 border-white/20 text-white placeholder:text-white/70"
                onClick={handleSearchClick}
                readOnly
              />
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSurpriseMe}
              className="h-10 w-10 p-0 bg-white/10 hover:bg-white/20 text-white"
              title="Surprise me"
            >
              <MagicWand size={16} />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* For You Section */}
      <section className="px-2">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold">For You</h3>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-xs"
            onClick={() => onNavigateToProfile?.('settings')}
          >
            Outdoor Preferences
            <ArrowRight size={14} className="ml-1" />
          </Button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2" {...forYouDragProps}>
          {recommendations.slice(0, 5).map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>
      </section>

      {/* Natural Feature Types */}
      <section className="bg-secondary py-4">
        <div className="px-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-white">Natural Feature Types</h3>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs text-white"
              onClick={() => onNavigateToFilters?.('poi-types')}
            >
              View All
              <ArrowRight size={14} className="ml-1" />
            </Button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2" {...taxonomiesDragProps}>
            {taxonomies.map((taxonomy) => (
              <TaxonomyAvatarCard
                key={taxonomy.id}
                taxonomy={taxonomy}
                onSelect={onTaxonomySelect || (() => {})}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Nearby Highlights */}
      <section className="px-2">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold">Nearby Highlights</h3>
          <Button variant="ghost" size="sm" className="text-xs">
            View All
            <ArrowRight size={14} className="ml-1" />
          </Button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2" {...nearbyDragProps}>
          {nearbyPlaces.slice(0, 5).map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>
      </section>

      {/* Special Designated Places */}
      <section className="bg-secondary py-4">
        <div className="px-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-white">Special Designated Places</h3>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs text-white"
              onClick={() => onNavigateToFilters?.('designations')}
            >
              View All
              <ArrowRight size={14} className="ml-1" />
            </Button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2" {...designationsDragProps}>
            {designations.map((designation) => (
              <DesignationAvatarCard
                key={designation.id}
                designation={designation}
                onSelect={onDesignationSelect || (() => {})}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Collections */}
      <section className="px-2 pb-4">
        <h3 className="text-base font-semibold mb-3">Featured Collections</h3>
        <div className="space-y-2">
          <Card className="bg-gradient-to-r from-accent/20 to-accent/10 border-accent/20">
            <CardContent className="p-3">
              <h4 className="font-semibold text-foreground mb-1 text-sm">Spring Weekend</h4>
              <p className="text-xs text-muted-foreground mb-2">
                Discover Florida's crystal-clear springs perfect for a refreshing weekend getaway
              </p>
              <Badge variant="secondary" className="text-xs">6 Places</Badge>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}