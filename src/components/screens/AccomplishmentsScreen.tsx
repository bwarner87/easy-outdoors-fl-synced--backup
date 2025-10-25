import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Trophy, 
  Plus, 
  Camera, 
  Share,
  MapPin,
  Calendar,
  Clock,
  Star,
  Heart,
  Flag
} from '@phosphor-icons/react'
import { getDesignationNames, getPlaceById, getPOIById, getTaxonomyById, type Place, type POI } from '@/lib/data'

interface Accomplishment {
  id: string
  type: 'visit' | 'activity' | 'photo'
  title: string
  place: string
  date: string
  notes?: string
  distance?: number
  duration?: number
  photos?: string[]
}

interface BadgeData {
  id: string
  name: string
  description: string
  icon: string
  earned: boolean
  progress: number
  target: number
  earnedDate?: string
}

interface AccomplishmentsScreenProps {
  onPlaceSelect?: (place: Place) => void
  onPOISelect?: (poi: POI) => void
}

export default function AccomplishmentsScreen({ onPlaceSelect, onPOISelect }: AccomplishmentsScreenProps) {
  const [savedPlaces] = useKV<string[]>('savedPlaces', [])
  const [savedPOIs] = useKV<string[]>('savedPOIs', [])
  const [discoveredPlaces] = useKV<string[]>('discoveredPlaces', [])
  const [discoveredPOIs] = useKV<string[]>('discoveredPOIs', [])
  const [favoritePlaces] = useKV<string[]>('favoritePlaces', [])
  const [favoritePOIs] = useKV<string[]>('favoritePOIs', [])

  // Get actual Place and POI objects from IDs
  const favoritePlacesObjects = (favoritePlaces || []).map(id => getPlaceById(id)).filter(Boolean) as Place[]
  const favoritePOIsObjects = (favoritePOIs || []).map(id => getPOIById(id)).filter(Boolean) as POI[]
  const savedPlacesObjects = (savedPlaces || []).map(id => getPlaceById(id)).filter(Boolean) as Place[]
  const savedPOIsObjects = (savedPOIs || []).map(id => getPOIById(id)).filter(Boolean) as POI[]
  const discoveredPlacesObjects = (discoveredPlaces || []).map(id => getPlaceById(id)).filter(Boolean) as Place[]
  const discoveredPOIsObjects = (discoveredPOIs || []).map(id => getPOIById(id)).filter(Boolean) as POI[]

  const [accomplishments, setAccomplishments] = useKV('accomplishments', [
    {
      id: '1',
      type: 'visit',
      title: 'Visited Ichetucknee Springs',
      place: 'Ichetucknee Springs State Park',
      date: '2024-01-15',
      notes: 'Beautiful crystal clear water perfect for swimming!',
      photos: []
    },
    {
      id: '2', 
      type: 'activity',
      title: 'Completed Blue Spring Trail',
      place: 'Blue Spring State Park',
      date: '2024-01-10',
      distance: 3.2,
      duration: 90,
      notes: 'Saw manatees!'
    }
  ])

  const [badges, setBadges] = useKV('badges', [
    {
      id: '1',
      name: 'Spring Seeker',
      description: 'Visit 5 different springs',
      icon: '💧',
      earned: false,
      progress: 2,
      target: 5
    },
    {
      id: '2',
      name: 'Trail Streak',
      description: 'Complete trails 7 days in a row',
      icon: '🥾',
      earned: true,
      progress: 7,
      target: 7,
      earnedDate: '2024-01-12'
    },
    {
      id: '3',
      name: 'Paddle Pioneer',
      description: 'Complete your first paddling trip',
      icon: '🛶',
      earned: false,
      progress: 0,
      target: 1
    },
    {
      id: '4',
      name: 'Wildlife Watcher',
      description: 'Spot 10 different wildlife species',
      icon: '🦌',
      earned: false,
      progress: 6,
      target: 10
    }
  ])

  const [activeTab, setActiveTab] = useState('badges')

  const totalPoints = accomplishments.length * 10 + badges.filter(b => b.earned).length * 50
  const earnedBadges = badges.filter(b => b.earned)

  return (
    <div className="p-2">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5 mb-2">
          <TabsTrigger value="badges" className="text-xs">Badges</TabsTrigger>
          <TabsTrigger value="timeline" className="text-xs">Timeline</TabsTrigger>
          <TabsTrigger value="favorites" className="text-xs">Favorites</TabsTrigger>
          <TabsTrigger value="saved" className="text-xs">Saved</TabsTrigger>
          <TabsTrigger value="discovered" className="text-xs">Discovered</TabsTrigger>
        </TabsList>

        <TabsContent value="badges" className="space-y-3">
          {/* Your Stats */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Your Stats</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex justify-between text-center gap-2">
                <div className="flex-1">
                  <p className="text-lg font-bold text-red-500">{(favoritePlaces || []).length + (favoritePOIs || []).length}</p>
                  <p className="text-xs text-muted-foreground">Favorites</p>
                </div>
                <div className="flex-1">
                  <p className="text-lg font-bold text-[#0D3F5F]">{(savedPlaces || []).length + (savedPOIs || []).length}</p>
                  <p className="text-xs text-muted-foreground">Saved</p>
                </div>
                <div className="flex-1">
                  <p className="text-lg font-bold text-[#036939]">{(discoveredPlaces || []).length + (discoveredPOIs || []).length}</p>
                  <p className="text-xs text-muted-foreground">Discovered</p>
                </div>
                <div className="flex-1">
                  <p className="text-lg font-bold text-accent">{earnedBadges.length}</p>
                  <p className="text-xs text-muted-foreground">Badges</p>
                </div>
                <div className="flex-1">
                  <p className="text-lg font-bold text-secondary">{totalPoints}</p>
                  <p className="text-xs text-muted-foreground">Points</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Log New Activity */}
          <Button 
            className="w-full h-16"
            onClick={() => {}}
          >
            <Plus size={20} className="mr-2" />
            Log New Adventure
          </Button>

          {/* Progress Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Trophy size={20} className="text-accent" />
                Badge Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                {earnedBadges.length} of {badges.length} badges earned
              </div>
            </CardContent>
          </Card>

          {/* Badges Grid */}
          <div className="space-y-3">
            {badges.map((badge) => (
              <Card key={badge.id} className={`${
                badge.earned ? 'bg-accent/5 border-accent/20' : ''
              }`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    {/* Badge Icon */}
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl ${
                      badge.earned 
                        ? 'bg-accent text-accent-foreground' 
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {badge.icon}
                    </div>

                    {/* Badge Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-sm">{badge.name}</h4>
                        {badge.earned && (
                          <Badge variant="secondary" className="text-xs">
                            Earned
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {badge.description}
                      </p>
                      
                      {!badge.earned && (
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-muted rounded-full h-2">
                            <div 
                              className="bg-accent h-2 rounded-full transition-all"
                              style={{ width: `${(badge.progress / badge.target) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {badge.progress}/{badge.target}
                          </span>
                        </div>
                      )}

                      {badge.earned && badge.earnedDate && (
                        <p className="text-xs text-accent">
                          Earned {new Date(badge.earnedDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    {/* Share Button */}
                    {badge.earned && (
                      <Button variant="ghost" size="icon">
                        <Share size={16} />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-2">
          {/* Your Stats */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Your Stats</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex justify-between text-center gap-2">
                <div className="flex-1">
                  <p className="text-lg font-bold text-red-500">{(favoritePlaces || []).length + (favoritePOIs || []).length}</p>
                  <p className="text-xs text-muted-foreground">Favorites</p>
                </div>
                <div className="flex-1">
                  <p className="text-lg font-bold text-[#0D3F5F]">{(savedPlaces || []).length + (savedPOIs || []).length}</p>
                  <p className="text-xs text-muted-foreground">Saved</p>
                </div>
                <div className="flex-1">
                  <p className="text-lg font-bold text-[#036939]">{(discoveredPlaces || []).length + (discoveredPOIs || []).length}</p>
                  <p className="text-xs text-muted-foreground">Discovered</p>
                </div>
                <div className="flex-1">
                  <p className="text-lg font-bold text-accent">{earnedBadges.length}</p>
                  <p className="text-xs text-muted-foreground">Badges</p>
                </div>
                <div className="flex-1">
                  <p className="text-lg font-bold text-secondary">{totalPoints}</p>
                  <p className="text-xs text-muted-foreground">Points</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Log New Activity */}
          <Button 
            className="w-full h-16"
            onClick={() => {}}
          >
            <Plus size={20} className="mr-2" />
            Log New Adventure
          </Button>

          {/* Timeline */}
          <div className="space-y-3">
            {accomplishments.map((accomplishment) => (
              <Card key={accomplishment.id}>
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    {/* Date */}
                    <div className="text-center flex-shrink-0">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mb-1">
                        {accomplishment.type === 'visit' && <MapPin size={16} className="text-primary" />}
                        {accomplishment.type === 'activity' && <Star size={16} className="text-accent" />}
                        {accomplishment.type === 'photo' && <Camera size={16} className="text-secondary" />}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {new Date(accomplishment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm mb-1">{accomplishment.title}</h4>
                      <p className="text-xs text-muted-foreground mb-2">{accomplishment.place}</p>
                      
                      {accomplishment.notes && (
                        <p className="text-sm mb-2">{accomplishment.notes}</p>
                      )}

                      {/* Metadata */}
                      <div className="flex gap-4 text-xs text-muted-foreground">
                        {accomplishment.distance && (
                          <div className="flex items-center gap-1">
                            <MapPin size={12} />
                            {accomplishment.distance} mi
                          </div>
                        )}
                        {accomplishment.duration && (
                          <div className="flex items-center gap-1">
                            <Clock size={12} />
                            {accomplishment.duration} min
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex-shrink-0">
                      <Button variant="ghost" size="icon">
                        <Share size={16} />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="favorites" className="space-y-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Heart size={16} className="text-red-500" />
                Favorite Places & POIs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {favoritePlacesObjects.map((place) => (
                <div 
                  key={place.id} 
                  className="flex items-center justify-between p-2 rounded border cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onPlaceSelect?.(place)}
                >
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-muted-foreground" />
                    <span className="text-sm">{place.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs capitalize">
                    {place.designations && place.designations.length > 0 
                      ? getDesignationNames(place.designations).join(', ')
                      : 'Unknown'
                    }
                  </Badge>
                </div>
              ))}
              {favoritePOIsObjects.map((poi) => (
                <div 
                  key={poi.id} 
                  className="flex items-center justify-between p-2 rounded border cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onPOISelect?.(poi)}
                >
                  <div className="flex items-center gap-2">
                    <Star size={16} className="text-muted-foreground" />
                    <span className="text-sm">{poi.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {poi.taxonomies && poi.taxonomies.length > 0 
                      ? poi.taxonomies.map(id => getTaxonomyById(id)?.name).filter(Boolean).join(', ')
                      : 'POI'
                    }
                  </Badge>
                </div>
              ))}
              {favoritePlacesObjects.length === 0 && favoritePOIsObjects.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No favorites yet. Start exploring and save your favorite places!
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="saved" className="space-y-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Flag size={16} className="text-[#0D3F5F]" weight="fill" />
                Saved Places & POIs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {savedPlacesObjects.map((place) => (
                <div 
                  key={place.id} 
                  className="flex items-center justify-between p-2 rounded border cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onPlaceSelect?.(place)}
                >
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-muted-foreground" />
                    <span className="text-sm">{place.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs capitalize">
                    {place.designations && place.designations.length > 0 
                      ? getDesignationNames(place.designations).join(', ')
                      : 'Unknown'
                    }
                  </Badge>
                </div>
              ))}
              {savedPOIsObjects.map((poi) => (
                <div 
                  key={poi.id} 
                  className="flex items-center justify-between p-2 rounded border cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onPOISelect?.(poi)}
                >
                  <div className="flex items-center gap-2">
                    <Star size={16} className="text-muted-foreground" />
                    <span className="text-sm">{poi.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {poi.taxonomies && poi.taxonomies.length > 0 
                      ? poi.taxonomies.map(id => getTaxonomyById(id)?.name).filter(Boolean).join(', ')
                      : 'POI'
                    }
                  </Badge>
                </div>
              ))}
              {savedPlacesObjects.length === 0 && savedPOIsObjects.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No saved places yet. Save places to find them easily later!
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="discovered" className="space-y-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Flag size={16} className="text-[#036939]" weight="fill" />
                Discovered Places & POIs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {discoveredPlacesObjects.map((place) => (
                <div 
                  key={place.id} 
                  className="flex items-center justify-between p-2 rounded border cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onPlaceSelect?.(place)}
                >
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-muted-foreground" />
                    <span className="text-sm">{place.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs capitalize">
                    {place.designations && place.designations.length > 0 
                      ? getDesignationNames(place.designations).join(', ')
                      : 'Unknown'
                    }
                  </Badge>
                </div>
              ))}
              {discoveredPOIsObjects.map((poi) => (
                <div 
                  key={poi.id} 
                  className="flex items-center justify-between p-2 rounded border cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onPOISelect?.(poi)}
                >
                  <div className="flex items-center gap-2">
                    <Star size={16} className="text-muted-foreground" />
                    <span className="text-sm">{poi.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {poi.taxonomies && poi.taxonomies.length > 0 
                      ? poi.taxonomies.map(id => getTaxonomyById(id)?.name).filter(Boolean).join(', ')
                      : 'POI'
                    }
                  </Badge>
                </div>
              ))}
              {discoveredPlacesObjects.length === 0 && discoveredPOIsObjects.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No discovered places yet. Mark places as discovered when you visit them!
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
