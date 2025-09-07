import { City } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { type Location } from '@/lib/data'

interface LocationRowProps {
  location: Location
  onSelect: () => void
}

export default function LocationRow({ location, onSelect }: LocationRowProps) {
  return (
    <div className="border-b border-border last:border-b-0">
      <Button
        variant="ghost"
        className="w-full h-auto py-3 px-4 justify-start hover:bg-muted/30 rounded-none"
        onClick={onSelect}
      >
        <div className="flex items-start gap-3 w-full">
          {/* Icon - same blue color as user location marker */}
          <div className="flex-shrink-0 mt-0.5">
            <City size={20} style={{ color: '#0D3F5F' }} />
          </div>

          {/* Content - 2 lines */}
          <div className="flex-1 min-w-0 text-left space-y-1">
            {/* First line: Name */}
            <div className="font-bold text-sm truncate">
              {location.name}, {location.state}
            </div>

            {/* Second line: Type */}
            <div className="text-xs text-muted-foreground capitalize">
              {location.type}
            </div>
          </div>
        </div>
      </Button>
    </div>
  )
}