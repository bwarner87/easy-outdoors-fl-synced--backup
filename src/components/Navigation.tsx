import { Button } from '@/components/ui/button'
import { 
  House, 
  MagnifyingGlass, 
  MapPin, 
  Backpack, 
  Trophy, 
  User 
} from '@phosphor-icons/react'

interface NavigationProps {
  currentScreen: string
  setCurrentScreen: (screen: string) => void
}

export default function Navigation({ currentScreen, setCurrentScreen }: NavigationProps) {
  const navItems = [
    { id: 'home', icon: House, label: 'Home' },
    { id: 'search', icon: MagnifyingGlass, label: 'Search' },
    { id: 'map', icon: MapPin, label: 'Map' },
    { id: 'gear', icon: Backpack, label: 'Gear' },
    { id: 'accomplishments', icon: Trophy, label: 'Badges' },
    { id: 'profile', icon: User, label: 'Profile' }
  ]

  return (
    <nav className="bg-card border-t border-border p-2 relative z-30">
      <div className="flex justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = currentScreen === item.id
          
          return (
            <Button
              key={item.id}
              variant={isActive ? "default" : "ghost"}
              size="sm"
              onClick={() => setCurrentScreen(item.id)}
              className={`flex flex-col items-center gap-1 h-auto py-2 px-3 ${
                isActive 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon size={20} weight={isActive ? "fill" : "regular"} />
              <span className="text-xs">{item.label}</span>
            </Button>
          )
        })}
      </div>
    </nav>
  )
}