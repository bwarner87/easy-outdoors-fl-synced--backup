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
      className="cursor-pointer hover:bg-muted/50 transition-colors flex-shrink-0 w-36 select-none"
      onClick={() => onSelect(designation)}
    >
      <CardContent className="p-2 flex flex-col items-center text-center">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-1.5">
          {designation.image ? (
            <img 
              src={designation.image} 
              alt={designation.name}
              className="w-6 h-6 object-cover rounded-full"
              draggable={false}
            />
          ) : (
            <Shield size={16} className="text-primary" />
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