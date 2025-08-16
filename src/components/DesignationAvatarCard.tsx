import { Card, CardContent } from '@/components/ui/card'
import { Shield } from '@phosphor-icons/react'
import { type Designation } from '@/lib/data'

interface DesignationAvatarCardProps {
  designation: Designation & { count?: number }
  onSelect: (designation: Designation) => void
}

export default function DesignationAvatarCard({ designation, onSelect }: DesignationAvatarCardProps) {
  return (
    <Card 
      className="cursor-pointer hover:bg-muted/50 transition-colors flex-shrink-0 w-28"
      onClick={() => onSelect(designation)}
    >
      <CardContent className="p-3 flex flex-col items-center text-center">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
          {designation.image ? (
            <img 
              src={designation.image} 
              alt={designation.name}
              className="w-7 h-7 object-cover rounded-full"
            />
          ) : (
            <Shield size={18} className="text-primary" />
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
          {designation.name}
        </span>
        {designation.count !== undefined && (
          <span className="text-xs text-muted-foreground">
            {designation.count}
          </span>
        )}
      </CardContent>
    </Card>
  )
}