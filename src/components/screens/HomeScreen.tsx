import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  MapPin, 
  Sun, 
  Star, 
  Navigation,
  Sparkle,
  ArrowRight
} from '@phosphor-icons/react'
import PlaceCard from '@/components/PlaceCard'
import TaxonomyAvatarCard from '@/components/TaxonomyAvatarCard'
import DesignationAvatarCard from '@/components/DesignationAvatarCard'
import { getRecommendations, getNearbyPlaces, getTaxonomiesWithCounts, getDesignationsWithCounts, type Place, type Taxonomy, type Designation } from '@/lib/data'

interface HomeScreenProps {
  onPlaceSelect: (place: Place) => void
  onTaxonomySelect?: (taxonomy: Taxonomy) => void
  onDesignationSelect?: (designation: Designation) => void
}

export default function HomeScreen({ onPlaceSelect, onTaxonomySelect, onDesignationSelect }: HomeScreenProps) {
  const [userPreferences] = useKV('userPreferences', {
    activities: ['hiking', 'photography'],
    distance: 25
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

  useEffect(() => {
    setRecommendations(getRecommendations(userPreferences))
    setNearbyPlaces(getNearbyPlaces())
    setTaxonomies(getTaxonomiesWithCounts())
    setDesignations(getDesignationsWithCounts())
  }, [userPreferences])

  return (
    <div className="p-2 space-y-3">
      {/* Welcome Banner */}
      <Card className="bg-gradient-to-r from-primary to-secondary text-primary-foreground">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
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
        </CardContent>
      </Card>
      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" className="h-16 flex flex-col gap-1">
          <Sparkle size={20} />
          <span className="text-xs">Surprise Me</span>
        </Button>
        <Button variant="outline" className="h-16 flex flex-col gap-1">
          <Navigation size={20} />
          <span className="text-xs">For You</span>
        </Button>
      </div>
      {/* Personalized Recommendations */}
      <section>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-base font-semibold">For You</h3>
          <Button variant="ghost" size="sm" className="text-xs">
            View All
            <ArrowRight size={14} className="ml-1" />
          </Button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 pr-4">
          {recommendations.slice(0, 5).map((place) => (
            <div key={place.id} className="flex-shrink-0 w-64">
              <PlaceCard 
                place={place} 
                showReason 
                onSelect={onPlaceSelect}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Natural Feature Types */}
      <section>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-base font-semibold">Natural Feature Types</h3>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 pr-4">
          {taxonomies.map((taxonomy) => (
            <TaxonomyAvatarCard
              key={taxonomy.id}
              taxonomy={taxonomy}
              onSelect={onTaxonomySelect || (() => {})}
            />
          ))}
        </div>
      </section>

      {/* Nearby Highlights */}
      <section>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-base font-semibold">Nearby Highlights</h3>
          <Button variant="ghost" size="sm" className="text-xs">
            View All
            <ArrowRight size={14} className="ml-1" />
          </Button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 pr-4">
          {nearbyPlaces.slice(0, 5).map((place) => (
            <div key={place.id} className="flex-shrink-0 w-64">
              <PlaceCard 
                place={place} 
                showDistance 
                onSelect={onPlaceSelect}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Special Designated Places */}
      <section>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-base font-semibold">Special Designated Places</h3>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 pr-4">
          {designations.map((designation) => (
            <DesignationAvatarCard
              key={designation.id}
              designation={designation}
              onSelect={onDesignationSelect || (() => {})}
            />
          ))}
        </div>
      </section>
      {/* Editorial Collections */}
      <section className="pb-4">
        <h3 className="text-base font-semibold mb-2">Featured Collections</h3>
        <div className="space-y-2">
          <Card className="bg-gradient-to-r from-accent/20 to-accent/10 border-accent/20">
            <CardContent className="p-3">
              <h4 className="font-semibold text-accent-foreground mb-1 text-sm">Spring Weekend</h4>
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