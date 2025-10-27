import { useState, useMemo, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { 
  Trophy, 
  Camera, 
  Share,
  MapPin,
  Calendar,
  Clock,
  Star,
  Heart,
  Flag,
  Signpost,
  StarHalf,
  GraduationCap,
  Binoculars,
  Compass
} from '@phosphor-icons/react'
import { getDesignationNames, getPlaceById, getPOIById, getTaxonomyById, sampleDesignations, sampleTaxonomies, type Place, type POI } from '@/lib/data'
import BadgeDetailModal from '@/components/BadgeDetailModal'
import BadgeCelebration from '@/components/BadgeCelebration'
import * as PhosphorIcons from '@phosphor-icons/react'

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

interface BadgeLevel {
  level: number
  name: string
  color: string
  requirement: number
}

interface BadgeData {
  id: string
  name: string
  description: string
  iconName: keyof typeof PhosphorIcons
  category: string
  progress: number
  levels: BadgeLevel[]
}

const BADGE_LEVELS: BadgeLevel[] = [
  { level: 1, name: 'Topaz', color: '#F4B860', requirement: 1 },
  { level: 2, name: 'Sapphire', color: '#1F4E79', requirement: 5 },
  { level: 3, name: 'Ruby', color: '#B22234', requirement: 10 },
  { level: 4, name: 'Emerald', color: '#007A3D', requirement: 15 }
]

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
  const [userRatings] = useKV<any[]>('userRatings', [])
  const [hasReadLeaveNoTrace] = useKV<boolean>('hasReadLeaveNoTrace', false)
  const [shareCount] = useKV<number>('shareCount', 0)

  const [previousBadgeLevels, setPreviousBadgeLevels] = useKV<Record<string, number>>('previousBadgeLevels', {})
  const [shownCelebrations, setShownCelebrations] = useKV<Record<string, number>>('shownCelebrations', {})
  const [celebrationBadge, setCelebrationBadge] = useState<{
    name: string
    icon: keyof typeof PhosphorIcons
    level: BadgeLevel
    progress: number
  } | null>(null)

  const favoritePlacesObjects = (favoritePlaces || []).map(id => getPlaceById(id)).filter(Boolean) as Place[]
  const favoritePOIsObjects = (favoritePOIs || []).map(id => getPOIById(id)).filter(Boolean) as POI[]
  const savedPlacesObjects = (savedPlaces || []).map(id => getPlaceById(id)).filter(Boolean) as Place[]
  const savedPOIsObjects = (savedPOIs || []).map(id => getPOIById(id)).filter(Boolean) as POI[]
  const discoveredPlacesObjects = (discoveredPlaces || []).map(id => getPlaceById(id)).filter(Boolean) as Place[]
  const discoveredPOIsObjects = (discoveredPOIs || []).map(id => getPOIById(id)).filter(Boolean) as POI[]

  const [accomplishments] = useKV('accomplishments', [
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

  const [selectedBadge, setSelectedBadge] = useState<BadgeData | null>(null)
  const [activeTab, setActiveTab] = useState('badges')

  const badges = useMemo(() => {
    const allBadges: BadgeData[] = []

    const reviewCount = (userRatings || []).filter(r => r.comment && r.comment.trim()).length
    const ratingCount = (userRatings || []).length

    allBadges.push({
      id: 'local_guide',
      name: 'Local Guide',
      description: 'Add reviews for places or POIs',
      iconName: 'Signpost',
      category: 'Application Mastery',
      progress: reviewCount,
      levels: BADGE_LEVELS
    })

    allBadges.push({
      id: 'star_player',
      name: 'Star Player',
      description: 'Add ratings for places or POIs',
      iconName: 'StarHalf',
      category: 'Application Mastery',
      progress: ratingCount,
      levels: BADGE_LEVELS
    })

    allBadges.push({
      id: 'steward',
      name: 'Steward',
      description: 'Read the Leave No Trace statement',
      iconName: 'GraduationCap',
      category: 'Application Mastery',
      progress: hasReadLeaveNoTrace ? 1 : 0,
      levels: [{ level: 1, name: 'Topaz', color: '#F4B860', requirement: 1 }]
    })

    allBadges.push({
      id: 'sharing_is_caring',
      name: 'Sharing is Caring',
      description: 'Share places or POIs with others',
      iconName: 'Share',
      category: 'Application Mastery',
      progress: shareCount || 0,
      levels: BADGE_LEVELS
    })

    allBadges.push({
      id: 'observer',
      name: 'Observer',
      description: 'Discover places',
      iconName: 'Binoculars',
      category: 'Places and POIs',
      progress: (discoveredPlaces || []).length,
      levels: BADGE_LEVELS
    })

    allBadges.push({
      id: 'surveyor',
      name: 'Surveyor',
      description: 'Discover POIs',
      iconName: 'Compass',
      category: 'Places and POIs',
      progress: (discoveredPOIs || []).length,
      levels: BADGE_LEVELS
    })

    sampleDesignations.forEach(designation => {
      const placesWithDesignation = (discoveredPlaces || [])
        .map(id => getPlaceById(id))
        .filter(place => place?.designations?.includes(designation.id))

      allBadges.push({
        id: `designation_${designation.id}`,
        name: designation.name,
        description: `Discover ${designation.name} locations`,
        iconName: 'MapPin',
        category: 'Places and POIs',
        progress: placesWithDesignation.length,
        levels: BADGE_LEVELS
      })
    })

    sampleTaxonomies.forEach(taxonomy => {
      const poisWithTaxonomy = (discoveredPOIs || [])
        .map(id => getPOIById(id))
        .filter(poi => poi?.taxonomies?.includes(taxonomy.id))

      allBadges.push({
        id: `taxonomy_${taxonomy.id}`,
        name: taxonomy.name,
        description: `Discover ${taxonomy.name} features`,
        iconName: 'Star',
        category: 'Places and POIs',
        progress: poisWithTaxonomy.length,
        levels: BADGE_LEVELS
      })
    })

    return allBadges
  }, [userRatings, hasReadLeaveNoTrace, shareCount, discoveredPlaces, discoveredPOIs])

  const getBadgeCurrentLevel = (badge: BadgeData) => {
    for (let i = badge.levels.length - 1; i >= 0; i--) {
      if (badge.progress >= badge.levels[i].requirement) {
        return badge.levels[i]
      }
    }
    return null
  }

  useEffect(() => {
    badges.forEach(badge => {
      const currentLevel = getBadgeCurrentLevel(badge)
      if (currentLevel) {
        const previousLevel = previousBadgeLevels[badge.id] || 0
        const shownLevel = shownCelebrations[badge.id] || 0
        
        if (currentLevel.level > previousLevel && currentLevel.level > shownLevel) {
          setCelebrationBadge({
            name: badge.name,
            icon: badge.iconName,
            level: currentLevel,
            progress: badge.progress
          })
          
          setPreviousBadgeLevels((prev) => ({
            ...prev,
            [badge.id]: currentLevel.level
          }))
          
          setShownCelebrations((prev) => ({
            ...prev,
            [badge.id]: currentLevel.level
          }))
        }
      }
    })
  }, [badges, previousBadgeLevels, shownCelebrations, setPreviousBadgeLevels, setShownCelebrations])

  const earnedBadgesCount = badges.filter(b => getBadgeCurrentLevel(b) !== null).length
  const totalPoints = accomplishments.length * 10 + earnedBadgesCount * 50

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
                  <p className="text-lg font-bold text-accent">{earnedBadgesCount}</p>
                  <p className="text-xs text-muted-foreground">Badges</p>
                </div>
                <div className="flex-1">
                  <p className="text-lg font-bold text-secondary">{totalPoints}</p>
                  <p className="text-xs text-muted-foreground">Points</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Badge Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Trophy size={20} className="text-accent" />
                Badge Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {['Application Mastery', 'Places and POIs'].map(category => {
                const categoryBadges = badges.filter(b => b.category === category)
                return (
                  <div key={category}>
                    <h4 className="text-sm font-semibold mb-2">{category}</h4>
                    <div className="flex flex-wrap gap-2">
                      {categoryBadges.map(badge => {
                        const currentLevel = getBadgeCurrentLevel(badge)
                        const Icon = PhosphorIcons[badge.iconName] as React.ComponentType<{ size?: number; weight?: string; className?: string }>
                        const isEarned = currentLevel !== null

                        return (
                          <Tooltip key={badge.id}>
                            <TooltipTrigger asChild>
                              <button
                                onClick={() => setSelectedBadge(badge)}
                                className="relative flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center border-4 transition-all hover:scale-110 cursor-pointer"
                                style={{
                                  borderColor: currentLevel?.color || '#E5E7EB',
                                  backgroundColor: isEarned ? `${currentLevel.color}15` : '#F9FAFB',
                                  opacity: isEarned ? 1 : 0.5
                                }}
                              >
                                {Icon && <Icon size={24} weight="duotone" className={isEarned ? 'text-foreground' : 'text-muted-foreground'} />}
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{badge.name}</p>
                            </TooltipContent>
                          </Tooltip>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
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
                  <p className="text-lg font-bold text-accent">{earnedBadgesCount}</p>
                  <p className="text-xs text-muted-foreground">Badges</p>
                </div>
                <div className="flex-1">
                  <p className="text-lg font-bold text-secondary">{totalPoints}</p>
                  <p className="text-xs text-muted-foreground">Points</p>
                </div>
              </div>
            </CardContent>
          </Card>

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

      <BadgeDetailModal
        isOpen={selectedBadge !== null}
        onClose={() => setSelectedBadge(null)}
        badge={selectedBadge}
      />

      <BadgeCelebration
        isOpen={celebrationBadge !== null}
        onClose={() => setCelebrationBadge(null)}
        badgeName={celebrationBadge?.name || ''}
        badgeIcon={celebrationBadge?.icon || 'Star'}
        level={celebrationBadge?.level || BADGE_LEVELS[0]}
        progress={celebrationBadge?.progress || 0}
      />
    </div>
  )
}
