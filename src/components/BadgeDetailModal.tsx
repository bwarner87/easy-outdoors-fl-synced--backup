import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge as BadgeUI } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import * as PhosphorIcons from '@phosphor-icons/react'

interface BadgeLevel {
  level: number
  name: string
  color: string
  requirement: number
}

interface BadgeData {
  id: string
  name: string
  description: string
  iconName: keyof typeof PhosphorIcons
  category: string
  progress: number
  levels: BadgeLevel[]
}

interface BadgeDetailModalProps {
  isOpen: boolean
  onClose: () => void
  badge: BadgeData | null
}

const BADGE_LEVELS: BadgeLevel[] = [
  { level: 1, name: 'Quartz', color: '#E7E5E4', requirement: 1 },
  { level: 2, name: 'Topaz', color: '#F4B860', requirement: 2 },
  { level: 3, name: 'Sapphire', color: '#1F4E79', requirement: 3 },
  { level: 4, name: 'Ruby', color: '#B22234', requirement: 4 },
  { level: 5, name: 'Emerald', color: '#007A3D', requirement: 5 },
  { level: 6, name: 'Diamond', color: '#F8F9FA', requirement: 6 }
]

export default function BadgeDetailModal({ isOpen, onClose, badge }: BadgeDetailModalProps) {
  if (!badge) return null

  const Icon = PhosphorIcons[badge.iconName] as React.ComponentType<{ size?: number; weight?: string; className?: string }>
  
  const getCurrentLevel = () => {
    for (let i = badge.levels.length - 1; i >= 0; i--) {
      if (badge.progress >= badge.levels[i].requirement) {
        return badge.levels[i]
      }
    }
    return null
  }

  const getNextLevel = () => {
    const currentLevel = getCurrentLevel()
    if (!currentLevel) return badge.levels[0]
    const currentIndex = badge.levels.findIndex(l => l.level === currentLevel.level)
    return currentIndex < badge.levels.length - 1 ? badge.levels[currentIndex + 1] : null
  }

  const currentLevel = getCurrentLevel()
  const nextLevel = getNextLevel()
  const isMaxLevel = currentLevel?.level === badge.levels[badge.levels.length - 1].level

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{badge.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-col items-center gap-3">
            <div 
              className="w-24 h-24 rounded-full flex items-center justify-center border-4"
              style={{ 
                borderColor: currentLevel?.color || '#E7E5E4',
                backgroundColor: currentLevel ? `${currentLevel.color}15` : '#F3F4F6'
              }}
            >
              {Icon && <Icon size={48} weight="duotone" className="text-foreground" />}
            </div>

            {currentLevel && (
              <BadgeUI 
                className="text-xs font-semibold"
                style={{ 
                  backgroundColor: currentLevel.color,
                  color: currentLevel.level === 6 ? '#000000' : '#FFFFFF'
                }}
              >
                {currentLevel.name} Level
              </BadgeUI>
            )}
            
            {!currentLevel && (
              <BadgeUI variant="outline" className="text-xs">
                Not Earned
              </BadgeUI>
            )}
          </div>

          <p className="text-sm text-muted-foreground text-center">
            {badge.description}
          </p>

          {!isMaxLevel && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progress to {nextLevel?.name}</span>
                <span>{badge.progress} / {nextLevel?.requirement}</span>
              </div>
              <Progress 
                value={(badge.progress / (nextLevel?.requirement || 1)) * 100} 
                className="h-2"
              />
            </div>
          )}

          {isMaxLevel && (
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-sm font-semibold text-accent">
                🎉 Maximum Level Achieved!
              </p>
            </div>
          )}

          <div className="space-y-2">
            <h4 className="text-sm font-semibold">All Levels</h4>
            <div className="space-y-2">
              {badge.levels.map((level) => {
                const isEarned = badge.progress >= level.requirement
                return (
                  <div 
                    key={level.level}
                    className={`flex items-center justify-between p-2 rounded ${
                      isEarned ? 'bg-muted/50' : 'opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-4 h-4 rounded-full border-2"
                        style={{ 
                          borderColor: level.color,
                          backgroundColor: isEarned ? level.color : 'transparent'
                        }}
                      />
                      <span className="text-sm font-medium">{level.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {level.requirement} required
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
