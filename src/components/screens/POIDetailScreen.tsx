import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft, 
  Star, 
  MapPin, 
  NavigationArrow,
  Camera,
  Info,
  Share
} from '@phosphor-icons/react'
import { type POI, getTaxonomyById, getPlaceById, getDesignationNames } from '@/lib/data'
import FavoriteButton from '@/components/FavoriteButton'

interface FavoritesState {
  isPlaceFavorite: (placeId: string) => boolean
  isPOIFavorite: (poiId: string) => boolean
  togglePlaceFavorite: (placeId: string) => void
  togglePOIFavorite: (poiId: string) => void
}

interface POIDetailScreenProps {
  poi: POI
  onBack: () => void
  onNavigate?: () => void
  onPlaceSelect?: (placeId: string) => void
  onGetDirections?: (poi: POI) => Promise<void>
  favoritesState: FavoritesState
}

export default function POIDetailScreen({ poi, onBack, onNavigate, onPlaceSelect, onGetDirections, favoritesState }: POIDetailScreenProps) {
  const associatedPlace = poi.placeId ? getPlaceById(poi.placeId) : null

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

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: poi.name,
        text: poi.description,
        url: window.location.href
      })
    } else {
      // Fallback for browsers without Web Share API
      navigator.clipboard.writeText(window.location.href)
    }
  }

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="flex-shrink-0 p-2">
        <div className="bg-background/95 backdrop-blur-sm border border-border rounded-lg p-3">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={onBack} className="h-8 w-8">
              <ArrowLeft size={18} />
            </Button>
            <div className="flex-1">
              <h1 className="font-bold text-base truncate">{poi.name}</h1>
              <div className="flex items-center gap-2">
                {poi.taxonomies && poi.taxonomies.length > 0 && (
                  <Badge variant="secondary" className="text-xs h-4">
                    {poi.taxonomies.map(taxonomyId => getTaxonomyById(taxonomyId)?.name).filter(Boolean).join(', ')}
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex gap-1">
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
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {/* Main Info Card */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h1 className="text-2xl font-bold mb-2">{poi.name}</h1>
                <div className="flex items-center gap-2 mb-3">
                  {poi.rating ? (
                    <>
                      <div className="flex items-center gap-1">
                        <Star size={16} weight="fill" className="text-yellow-500" />
                        <span className="font-medium">{poi.rating}</span>
                      </div>
                      <span className="text-muted-foreground">•</span>
                    </>
                  ) : (
                    <>
                      <span className="text-sm text-muted-foreground">No rating</span>
                      <span className="text-muted-foreground">•</span>
                    </>
                  )}
                  <div className="flex items-center gap-1">
                    <MapPin size={16} className="text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {poi.lat.toFixed(4)}, {poi.lon.toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-muted-foreground mb-4">{poi.description}</p>

            {/* Taxonomies */}
            <div className="flex flex-wrap gap-2 mb-4">
              {poi.taxonomies.map(taxonomyId => {
                const taxonomy = getTaxonomyById(taxonomyId)
                return taxonomy ? (
                  <Badge key={taxonomyId} variant="secondary">
                    {taxonomy.name}
                  </Badge>
                ) : null
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button 
                onClick={handleGetDirections}
                className="flex-1"
              >
                <NavigationArrow size={16} className="mr-2" />
                Get Directions
              </Button>
              <Button 
                variant="outline"
                size="icon"
              >
                <Camera size={16} />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Associated Place */}
        {associatedPlace && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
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

        {/* Taxonomy Details */}
        {poi.taxonomies.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">About These Features</CardTitle>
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
      </div>
    </div>
  )
}