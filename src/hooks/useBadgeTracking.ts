import { useKV } from '@github/spark/hooks'
import { useEffect } from 'react'

interface BadgeLevel {
  level: number
  name: string
  color: string
  requirement: number
}

export const BADGE_LEVELS: BadgeLevel[] = [
  { level: 1, name: 'Topaz', color: '#F4B860', requirement: 1 },
  { level: 2, name: 'Sapphire', color: '#1F4E79', requirement: 5 },
  { level: 3, name: 'Ruby', color: '#B22234', requirement: 10 },
  { level: 4, name: 'Emerald', color: '#007A3D', requirement: 15 }
]

export function useBadgeTracking() {
  const [previousBadgeLevels, setPreviousBadgeLevels] = useKV<Record<string, number>>('previousBadgeLevels', {})

  const checkBadgeProgress = (badgeId: string, currentProgress: number, levels: BadgeLevel[] = BADGE_LEVELS) => {
    const currentLevel = getCurrentLevel(currentProgress, levels)
    
    if (currentLevel) {
      const previousLevel = previousBadgeLevels[badgeId] || 0
      
      if (currentLevel.level > previousLevel) {
        setPreviousBadgeLevels((prev) => ({
          ...prev,
          [badgeId]: currentLevel.level
        }))
        
        return currentLevel
      }
    }
    
    return null
  }

  const getCurrentLevel = (progress: number, levels: BadgeLevel[] = BADGE_LEVELS): BadgeLevel | null => {
    for (let i = levels.length - 1; i >= 0; i--) {
      if (progress >= levels[i].requirement) {
        return levels[i]
      }
    }
    return null
  }

  return {
    checkBadgeProgress,
    getCurrentLevel,
    previousBadgeLevels
  }
}
