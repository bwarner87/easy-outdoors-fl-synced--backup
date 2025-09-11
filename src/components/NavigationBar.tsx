import React from 'react'
import { Button } from '@/components/ui/button'
import { House, MagnifyingGlass, Backpack, Trophy, User } from '@phosphor-icons/react'

interface NavigationBarProps {
  currentScreen: string
  onNavigate: (screen: 'home' | 'search' | 'gear' | 'accomplishments' | 'profile') => void
}

export function NavigationBar({ currentScreen, onNavigate }: NavigationBarProps) {
  const navItems = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'search', label: 'Search', icon: MagnifyingGlass },
    { id: 'gear', label: 'Gear', icon: Backpack },
    { id: 'accomplishments', label: 'Stats', icon: Trophy },
    { id: 'profile', label: 'Profile', icon: User }
  ]

  return (
    <nav className="bg-background border-t border-border p-2">
      <div className="flex justify-around items-center max-w-md mx-auto">
        {navItems.map(({ id, label, icon: Icon }) => (
          <Button
            key={id}
            variant="ghost"
            size="sm"
            onClick={() => onNavigate(id as any)}
            className={`flex flex-col items-center gap-1 h-auto py-2 px-3 ${
              currentScreen === id 
                ? 'text-primary' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon size={20} weight={currentScreen === id ? 'fill' : 'regular'} />
            <span className="text-xs font-medium">{label}</span>
          </Button>
        ))}
      </div>
    </nav>
  )
}