import { Button } from '@/components/ui/button'
import { 
  House, 
  MagnifyingGlass, 
  MapPin, 
  Backpack, 
  Trophy
} from '@phosphor-icons/react'

interface NavigationProps {
  currentScreen: string
  setCurrentScreen: (screen: string) => void
  onNavigate?: (screen: string) => void
}

export default function Navigation({ currentScreen, setCurrentScreen, onNavigate }: NavigationProps) {
  const navItems = [
    { id: 'home', icon: House, label: 'Home' },
    { id: 'search', icon: MagnifyingGlass, label: 'Search' },
    { id: 'map', icon: MapPin, label: 'Map' },
    { id: 'gear', icon: Backpack, label: 'Gear' },
    { id: 'accomplishments', icon: Trophy, label: 'Badges' }
  ]

  const handleNavigate = (screen: string) => {
    setCurrentScreen(screen)
    onNavigate?.(screen)
  }

  return (
    <nav className="bg-card border-t border-border p-1.5 w-full">
      <div className="flex justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = currentScreen === item.id
          
          return (
            <Button
              key={item.id}
              variant={isActive ? "default" : "ghost"}
              size="sm"
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center gap-0.5 h-auto py-1.5 px-2 ${
                isActive 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon size={18} weight={isActive ? "fill" : "regular"} />
              <span className="text-xs">{item.label}</span>
            </Button>
          )
        })}
      </div>
    </nav>
  )
}