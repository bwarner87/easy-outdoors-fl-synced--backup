import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft, 
  Star, 
  MapPin, 
  TrafficSign,
  MapPinLine,
  Camera,
  Info,
  Share
} from '@phosphor-icons/react'
import { type POI, getTaxonomyById, getPlaceById, getDesignationNames } from '@/lib/data'
import FavoriteButton from '@/components/FavoriteButton'
import SavedDiscoveredButton from '@/components/SavedDiscoveredButton'
import { useSavedDiscovered } from '@/hooks/useSavedDiscovered'
import { type Rating } from './RatingsScreen'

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

interface POIDetailScreenProps {
  poi: POI
  onBack: () => void
  onNavigate?: () => void
  onPlaceSelect?: (placeId: string) => void
  onGetDirections?: (poi: POI) => Promise<void>
  onNavigateToMapWithPOI?: (poi: POI) => void
  onShowRatings?: (poi: POI) => void
  favoritesState: FavoritesState
}

export default function POIDetailScreen({ poi, onBack, onNavigate, onPlaceSelect, onGetDirections, onNavigateToMapWithPOI, onShowRatings, favoritesState }: POIDetailScreenProps) {
  const associatedPlace = poi.placeId ? getPlaceById(poi.placeId) : null
  const { cyclePOIState } = useSavedDiscovered(favoritesState)
  
  const storageKey = `ratings_poi_${poi.id}`
  const [ratings] = useKV<Rating[]>(storageKey, [])
  
  const displayRating = ratings && ratings.length > 0
    ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
    : poi.rating?.toFixed(1) || null

  const handleViewOnMap = () => {
    if (onNavigateToMapWithPOI) {
      onNavigateToMapWithPOI(poi)
    }
  }

  const handleGetDirections = async () => {
    if (onGetDirections) {
      await onGetDirections(poi)
    } else {
      // Fallback to Apple Maps if no handler provided
      const url = `https://maps.apple.com/?q=${poi.lat},${poi.lon}&ll=${poi.lat},${poi.lon}&t=m`
      window.open(url, '_blank')
    }
    if (onNavigate) onNavigate()
  }

  const [shareCount, setShareCount] = useKV<number>('shareCount', 0)

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: poi.name,
          text: poi.description,
          url: window.location.href
        })
        setShareCount((current) => (current || 0) + 1)
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setShareCount((current) => (current || 0) + 1)
      }
    } catch (error) {
      console.error('Error sharing:', error)
    }
  }

  return (
    <div className="p-2 space-y-3 pb-16">
      {/* Header with back button */}
      <div className="bg-background/95 backdrop-blur-sm border border-border rounded-lg p-3">
        <div className="flex items-start gap-2">
          <Button variant="ghost" size="icon" onClick={onBack} className="h-8 w-8 mt-1">
            <ArrowLeft size={18} />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-base line-clamp-2 leading-tight mb-1">{poi.name}</h1>
            <div className="flex items-center gap-2 flex-wrap">
              {poi.taxonomies && poi.taxonomies.length > 0 && 
                poi.taxonomies.map(taxonomyId => {
                  const taxonomy = getTaxonomyById(taxonomyId)
                  return taxonomy ? (
                    <Badge key={taxonomyId} variant="secondary" className="text-xs h-4">
                      {taxonomy.name}
                    </Badge>
                  ) : null
                }).filter(Boolean)
              }
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex gap-1">
              <SavedDiscoveredButton
                isSaved={favoritesState.isPOISaved(poi.id)}
                isDiscovered={favoritesState.isPOIDiscovered(poi.id)}
                onToggle={() => cyclePOIState(poi.id)}
                className="h-8 w-8"
              />
              <FavoriteButton 
                type="poi"
                id={poi.id}
                size={16}
                className="h-8 w-8"
                favoritesState={favoritesState}
              />
              <Button variant="ghost" size="icon" onClick={handleShare} className="h-8 w-8">
                <Share size={16} />
              </Button>
            </div>
            {displayRating ? (
              <button 
                onClick={() => onShowRatings?.(poi)}
                className="flex items-center gap-1 hover:opacity-70 transition-opacity cursor-pointer"
              >
                <Star size={12} className="text-yellow-500 fill-yellow-500" />
                <span className="text-xs text-muted-foreground">{displayRating}</span>
              </button>
            ) : (
              <button 
                onClick={() => onShowRatings?.(poi)}
                className="text-xs text-muted-foreground hover:opacity-70 transition-opacity cursor-pointer"
              >
                No rating
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Image Card */}
      <Card className="overflow-hidden">
        <div className="h-40 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center relative">
          <Camera size={40} className="text-muted-foreground" />
        </div>
      </Card>

      {/* Action Buttons */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 gap-3">
            <Button onClick={handleGetDirections}>
              <TrafficSign size={16} className="mr-2" />
              Get Directions
            </Button>
            <Button variant="outline" onClick={handleViewOnMap}>
              <MapPinLine size={16} className="mr-2" />
              View on Map
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* About These Features */}
      {poi.taxonomies.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">About These Features</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {poi.taxonomies.map(taxonomyId => {
              const taxonomy = getTaxonomyById(taxonomyId)
              return taxonomy ? (
                <div key={taxonomyId} className="border-l-2 border-primary/30 pl-4">
                  <h3 className="font-medium mb-1">{taxonomy.name}</h3>
                  <p className="text-sm text-muted-foreground">{taxonomy.description}</p>
                  {taxonomy.aliases.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      <span className="text-xs text-muted-foreground">Also known as:</span>
                      {taxonomy.aliases.map((alias, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {alias}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ) : null
            })}
          </CardContent>
        </Card>
      )}

      {/* Located In */}
      {associatedPlace && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Info size={20} />
              Located in
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div 
              className="flex items-center justify-between p-3 bg-muted rounded-lg cursor-pointer hover:bg-muted/80 transition-colors"
              onClick={() => onPlaceSelect && onPlaceSelect(associatedPlace.id)}
            >
              <div>
                <h3 className="font-medium">{associatedPlace.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {associatedPlace.designations && associatedPlace.designations.length > 0 
                    ? getDesignationNames(associatedPlace.designations).join(', ')
                    : 'Unknown designation'
                  }
                </p>
              </div>
              {associatedPlace.rating ? (
                <div className="flex items-center gap-1">
                  <Star size={14} weight="fill" className="text-yellow-500" />
                  <span className="text-sm font-medium">{associatedPlace.rating}</span>
                </div>
              ) : (
                <span className="text-sm text-muted-foreground">No rating</span>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}