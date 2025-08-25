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
      color: 'bg-lime-500 hover:bg-lime-600 text-white'
    },
    { 
      value: 'places' as const, 
      label: 'Places', 
      icon: MapPin,
      color: 'bg-blue-500 hover:bg-blue-600 text-white'
    },
    { 
      value: 'both' as const, 
      label: 'Both', 
      icon: null,
      color: 'bg-slate-800 hover:bg-slate-900 text-white'
    }
  ]

  return (
    <div className={`inline-flex bg-muted rounded-lg p-1 ${className}`}>
      {options.map((option) => {
        const isActive = value === option.value
        const IconComponent = option.icon

        return (
          <Button
            key={option.value}
            variant="ghost"
            size="sm"
            onClick={() => onChange(option.value)}
            className={`
              h-8 px-3 text-xs font-medium transition-all
              ${isActive 
                ? option.color 
                : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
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