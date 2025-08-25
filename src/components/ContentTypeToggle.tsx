import { MapPin, Binoculars } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'

interface ContentTypeToggleProps {
  value: 'pois' | 'places' | 'both'
  onChange: (value: 'pois' | 'places' | 'both') => void
  className?: string
}

export default function ContentTypeToggle({ value, onChange, className = '' }: ContentTypeToggleProps) {
  const options = [
    { 
      value: 'pois' as const, 
      label: 'POIs', 
      icon: Binoculars,
      activeStyle: { backgroundColor: '#66C800', color: 'white' },
      hoverStyle: 'hover:bg-lime-600'
    },
    { 
      value: 'places' as const, 
      label: 'Places', 
      icon: MapPin,
      activeStyle: { backgroundColor: '#036939', color: 'white' },
      hoverStyle: 'hover:bg-green-700'
    },
    { 
      value: 'both' as const, 
      label: 'Both', 
      icon: null,
      activeStyle: { backgroundColor: '#000000', color: 'white' },
      hoverStyle: 'hover:bg-gray-800'
    }
  ]

  return (
    <div className={`inline-flex bg-muted rounded-lg p-1 border border-border ${className}`}>
      {options.map((option) => {
        const isActive = value === option.value
        const IconComponent = option.icon

        return (
          <Button
            key={option.value}
            variant="ghost"
            size="sm"
            onClick={() => onChange(option.value)}
            style={isActive ? option.activeStyle : undefined}
            className={`
              h-8 px-3 text-xs font-medium transition-all
              ${isActive 
                ? 'text-white' 
                : `text-muted-foreground hover:text-foreground hover:bg-background/50 ${option.hoverStyle}`
              }
            `}
          >
            {IconComponent && <IconComponent size={14} className="mr-1" />}
            {option.label}
          </Button>
        )
      })}
    </div>
  )
}