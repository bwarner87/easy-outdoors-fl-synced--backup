import { Card, CardContent } from '@/components/ui/card'
import { Mountains } from '@phosphor-icons/react'
import { type Taxonomy } from '@/lib/data'

interface TaxonomyAvatarCardProps {
  taxonomy: Taxonomy & { count?: number }
  onSelect: (taxonomy: Taxonomy) => void
}

export default function TaxonomyAvatarCard({ taxonomy, onSelect }: TaxonomyAvatarCardProps) {
  return (
    <Card 
      className="cursor-pointer hover:bg-muted/50 transition-colors flex-shrink-0 w-36 select-none"
      onClick={() => onSelect(taxonomy)}
    >
      <CardContent className="p-2 flex flex-col items-center text-center">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-1.5">
          {taxonomy.image ? (
            <img 
              src={taxonomy.image} 
              alt={taxonomy.name}
              className="w-6 h-6 object-cover rounded-full"
              draggable={false}
            />
          ) : (
            <Mountains size={16} className="text-primary" />
          )}
        </div>
        <span 
          className="text-xs font-medium text-center leading-tight mb-1 w-full"
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}
        >
          {taxonomy.name}
        </span>
        {taxonomy.count !== undefined && (
          <span className="text-xs text-muted-foreground">
            {taxonomy.count}
          </span>
        )}
      </CardContent>
    </Card>
  )
}