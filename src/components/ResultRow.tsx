import { Star, MapPin, MapPinArea } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { type Place, type POI, getTaxonomyById } from '@/lib/data'

interface ResultRowProps {
  item: Place | POI
  type: 'place' | 'poi'
  onSelect: () => void
}

export default function ResultRow({ item, type, onSelect }: ResultRowProps) {
  const truncateText = (text: string, maxLength: number = 20) => {
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text
  }

  const formatRating = (rating?: number) => {
    if (!rating) return 'No rating'
    return rating.toFixed(1)
  }

  const getPOITypeDisplay = (poi: POI) => {
    if (poi.taxonomies && poi.taxonomies.length > 0) {
      const taxonomy = getTaxonomyById(poi.taxonomies[0])
      return taxonomy ? taxonomy.name : poi.taxonomies[0].replace('_', ' ')
    }
    return 'POI'
  }

  const getDesignationsDisplay = (place: Place) => {
    if (!place.designations || place.designations.length === 0) {
      return 'No designation'
    }
    return place.designations.join(', ').replace(/_/g, ' ')
  }

  return (
    <Button
      variant="ghost"
      className="w-full h-auto p-3 justify-start hover:bg-muted/50 rounded-none"
      onClick={onSelect}
    >
      <div className="flex items-center gap-3 w-full">
        {/* Icon */}
        <div className="flex-shrink-0">
          {type === 'place' ? (
            <MapPinArea size={20} className="text-green-600" />
          ) : (
            <MapPin size={20} className="text-lime-500" />
          )}
        </div>

        {/* Name */}
        <div className="flex-1 min-w-0 text-left">
          <div className="font-bold text-sm truncate">
            {item.name}
          </div>
        </div>

        {/* Type/Designations and Counts */}
        <div className="flex-shrink-0 text-xs text-muted-foreground text-right">
          {type === 'place' ? (
            <div className="space-y-1">
              <div className="truncate max-w-24">
                {truncateText(getDesignationsDisplay(item as Place))}
              </div>
              <div className="text-xs">
                {(item as Place).pois?.length || 0} POIs, {(item as Place).activities.length} Activities
              </div>
            </div>
          ) : (
            <div className="truncate max-w-24">
              {truncateText(getPOITypeDisplay(item as POI))}
            </div>
          )}
        </div>

        {/* Rating */}
        <div className="flex-shrink-0 flex items-center gap-1 text-xs">
          <Star 
            size={14} 
            weight="fill" 
            className="text-yellow-400"
          />
          <span className="text-muted-foreground">
            {formatRating(item.rating)}
          </span>
        </div>
      </div>
    </Button>
  )
}