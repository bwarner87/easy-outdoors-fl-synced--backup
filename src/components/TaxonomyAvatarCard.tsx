import { Card, CardContent } from '@/components/ui/card'
import { Mountain } from '@phosphor-icons/react'
import { type Taxonomy } from '@/lib/data'

interface TaxonomyAvatarCardProps {
  taxonomy: Taxonomy
  onSelect: (taxonomy: Taxonomy) => void
}

export default function TaxonomyAvatarCard({ taxonomy, onSelect }: TaxonomyAvatarCardProps) {
  return (
    <Card 
      className="cursor-pointer hover:bg-muted/50 transition-colors flex-shrink-0 w-20"
      onClick={() => onSelect(taxonomy)}
    >
      <CardContent className="p-3 flex flex-col items-center text-center">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
          {taxonomy.image ? (
            <img 
              src={taxonomy.image} 
              alt={taxonomy.name}
              className="w-8 h-8 object-cover rounded-full"
            />
          ) : (
            <Mountain size={20} className="text-primary" />
          )}
        </div>
        <span className="text-xs font-medium text-center line-clamp-2 leading-tight">
          {taxonomy.name}
        </span>
      </CardContent>
    </Card>
  )
}