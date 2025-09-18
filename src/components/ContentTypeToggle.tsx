import { MapPin, MapPinArea, MapPinPlus } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'

interface ContentTypeToggleProps {
  value: 'pois' | 'places' | 'both'
  onChange: (value: 'pois' | 'places' | 'both') => void
  className?: string
  vertical?: boolean
}

export default function ContentTypeToggle({ value, onChange, className = '', vertical = false }: ContentTypeToggleProps) {
  const options = [
    { 
      value: 'pois' as const, 
      label: 'POIs', 
      icon: MapPin,
      activeStyle: { backgroundColor: '#66C800', color: 'white' },
      hoverStyle: 'hover:bg-lime-600'
    },
    { 
      value: 'places' as const, 
      label: 'Places', 
      icon: MapPinArea,
      activeStyle: { backgroundColor: '#036939', color: 'white' },
      hoverStyle: 'hover:bg-green-700'
    },
    { 
      value: 'both' as const, 
      label: 'Both', 
      icon: MapPinPlus,
      activeStyle: { backgroundColor: '#000000', color: 'white' },
      hoverStyle: 'hover:bg-gray-800'
    }
  ]

  return (
    <div className={`inline-flex bg-muted rounded-lg p-1 border border-border ${vertical ? 'flex-col' : ''} ${className}`}>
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
              ${vertical ? 'h-8 w-full px-2 justify-center' : 'h-8 px-3'} 
              text-xs font-medium transition-all
              ${isActive 
                ? 'text-white' 
                : `text-muted-foreground hover:text-foreground hover:bg-background/50 ${option.hoverStyle}`
              }
            `}
          >
            {IconComponent && <IconComponent size={14} className={vertical ? '' : 'mr-1'} />}
            {!vertical && option.label}
          </Button>
        )
      })}
    </div>
  )
}