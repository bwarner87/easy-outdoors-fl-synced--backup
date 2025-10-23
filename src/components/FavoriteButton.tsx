import { Button } from '@/components/ui/button'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import { Heart } from '@phosphor-icons/react'

interface FavoritesState {
  isPlaceFavorite: (placeId: string) => boolean
  isPOIFavorite: (poiId: string) => boolean
  togglePlaceFavorite: (placeId: string) => void
  togglePOIFavorite: (poiId: string) => void
  savedPlaces?: string[]
  savedPOIs?: string[]
  discoveredPlaces?: string[]
  discoveredPOIs?: string[]
  isPlaceSaved?: (placeId: string) => boolean
  isPOISaved?: (poiId: string) => boolean
  isPlaceDiscovered?: (placeId: string) => boolean
  isPOIDiscovered?: (poiId: string) => boolean
  togglePlaceSaved?: (placeId: string) => void
  togglePOISaved?: (poiId: string) => void
  togglePlaceDiscovered?: (placeId: string) => void
  togglePOIDiscovered?: (poiId: string) => void
}

interface FavoriteButtonProps {
  type: 'place' | 'poi'
  id: string
  size?: number
  className?: string
  onClick?: (e: React.MouseEvent) => void
  favoritesState: FavoritesState
}

export default function FavoriteButton({ 
  type, 
  id, 
  size = 16, 
  className = '',
  onClick,
  favoritesState
}: FavoriteButtonProps) {
  const { isPlaceFavorite, isPOIFavorite, togglePlaceFavorite, togglePOIFavorite } = favoritesState
  
  const isFavorite = type === 'place' ? isPlaceFavorite(id) : isPOIFavorite(id)
  
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    
    if (type === 'place') {
      togglePlaceFavorite(id)
    } else {
      togglePOIFavorite(id)
    }
    
    if (onClick) {
      onClick(e)
    }
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleClick}
          className={`hover:bg-red-50 ${className}`}
        >
          <Heart 
            size={size} 
            weight={isFavorite ? "fill" : "regular"}
            className={isFavorite ? "text-red-500" : "text-muted-foreground"}
          />
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>{isFavorite ? 'Favorited' : 'Favorite'}</p>
      </TooltipContent>
    </Tooltip>
  )
}