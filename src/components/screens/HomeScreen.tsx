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
  const [recommendations, setRecommendations] = useState<Place[]>([])
  const [nearbyPlaces, setNearbyPlaces] = useState<Place[]>([])
  const [taxonomies, setTaxonomies] = useState<(Taxonomy & { count: number })[]>([])
  const [designations, setDesignations] = useState<(Designation & { count: number })[]>([])
  const [weather] = useKV('currentWeather', {
    temp: 78,
    condition: 'Sunny',
    location: 'Gainesville, FL'
  })

  useEffect(() => {
    try {
      setRecommendations(getRecommendations(userPreferences))
      setNearbyPlaces(getNearbyPlaces())
      setTaxonomies(getTaxonomiesWithCounts())
      setDesignations(getDesignationsWithCounts())
    } catch (error) {
      console.error('Error loading home screen data:', error)
    }
  }, [userPreferences])

  return (
    <div className="p-4 space-y-6">
      {/* Welcome Banner */}
      <Card className="bg-gradient-to-r from-primary to-secondary text-primary-foreground">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold mb-1">Good morning, Explorer!</h2>
              <p className="text-primary-foreground/80">Perfect weather for outdoor adventures</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 mb-1">
                <Sun size={20} />
                <span className="font-semibold">{weather.temp}°F</span>
              </div>
              <p className="text-sm text-primary-foreground/80">{weather.condition}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" className="h-20 flex flex-col gap-2">
          <Sparkle size={24} />
          <span className="text-sm">Surprise Me</span>
        </Button>
        <Button variant="outline" className="h-20 flex flex-col gap-2">
          <Navigation size={24} />
          <span className="text-sm">For You</span>
        </Button>
      </div>
      {/* Personalized Recommendations */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">For You</h3>
          <Button variant="ghost" size="sm">
            View All
            <ArrowRight size={16} className="ml-1" />
          </Button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 pr-4">
          {recommendations.slice(0, 5).map((place) => (
            <div key={place.id} className="flex-shrink-0 w-72">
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
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Natural Feature Types</h3>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 pr-4">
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
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Nearby Highlights</h3>
          <Button variant="ghost" size="sm">
            View All
            <ArrowRight size={16} className="ml-1" />
          </Button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 pr-4">
          {nearbyPlaces.slice(0, 5).map((place) => (
            <div key={place.id} className="flex-shrink-0 w-72">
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
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Special Designated Places</h3>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 pr-4">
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
      <section>
        <h3 className="text-lg font-semibold mb-3">Featured Collections</h3>
        <div className="space-y-3">
          <Card className="bg-gradient-to-r from-accent/20 to-accent/10 border-accent/20">
            <CardContent className="p-4">
              <h4 className="font-semibold text-accent-foreground mb-1">Spring Weekend</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Discover Florida's crystal-clear springs perfect for a refreshing weekend getaway
              </p>
              <Badge variant="secondary">6 Places</Badge>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}