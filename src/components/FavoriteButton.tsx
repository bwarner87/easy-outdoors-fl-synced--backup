import { Button } from '@/components/ui/button'
import { Heart } from '@phosphor-icons/react'
import { useFavorites } from '@/hooks/useFavorites'

interface FavoriteButtonProps {
  type: 'place' | 'poi'
  id: string
  size?: number
  className?: string
  onClick?: (e: React.MouseEvent) => void
}

export default function FavoriteButton({ 
  type, 
  id, 
  size = 16, 
  className = '',
  onClick 
}: FavoriteButtonProps) {
  const { isPlaceFavorite, isPOIFavorite, togglePlaceFavorite, togglePOIFavorite } = useFavorites()
  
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
  )
}