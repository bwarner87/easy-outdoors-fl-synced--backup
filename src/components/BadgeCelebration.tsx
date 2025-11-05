import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import * as PhosphorIcons from '@phosphor-icons/react'
import { Confetti, Sparkle, Star } from '@phosphor-icons/react'

interface BadgeLevel {
  level: number
  name: string
  color: string
  requirement: number
}

interface BadgeCelebrationProps {
  isOpen: boolean
  onClose: () => void
  badgeName: string
  badgeIcon: keyof typeof PhosphorIcons
  level: BadgeLevel
  progress: number
}

export default function BadgeCelebration({ 
  isOpen, 
  onClose, 
  badgeName, 
  badgeIcon, 
  level,
  progress 
}: BadgeCelebrationProps) {
  const [showContent, setShowContent] = useState(false)
  const Icon = PhosphorIcons[badgeIcon] as React.ComponentType<{ size?: number; weight?: string; className?: string }>

  useEffect(() => {
    if (isOpen) {
      setShowContent(true)
      const timer = setTimeout(() => {
        setShowContent(false)
        setTimeout(onClose, 300)
      }, 3500)
      return () => clearTimeout(timer)
    }
  }, [isOpen, onClose])

  const confettiCount = 30

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          {Array.from({ length: confettiCount }).map((_, i) => {
            const randomX = Math.random() * 100 - 50
            const randomDelay = Math.random() * 0.5
            const randomDuration = 2 + Math.random() * 1.5
            const colors = [level.color, '#FFD700', '#FF6B6B', '#4ECDC4', '#95E1D3']
            const randomColor = colors[Math.floor(Math.random() * colors.length)]
            
            return (
              <motion.div
                key={i}
                className="absolute"
                initial={{ 
                  top: '50%', 
                  left: '50%',
                  opacity: 1,
                  scale: 0 
                }}
                animate={{ 
                  top: ['50%', '100%'],
                  left: `calc(50% + ${randomX}vw)`,
                  opacity: [1, 1, 0],
                  scale: [0, 1, 1],
                  rotate: [0, 360 * (Math.random() > 0.5 ? 1 : -1)]
                }}
                transition={{ 
                  duration: randomDuration,
                  delay: randomDelay,
                  ease: 'easeOut'
                }}
              >
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: randomColor }}
                />
              </motion.div>
            )
          })}

          {[...Array(12)].map((_, i) => {
            const angle = (i / 12) * 360
            const radius = 200
            const x = Math.cos((angle * Math.PI) / 180) * radius
            const y = Math.sin((angle * Math.PI) / 180) * radius
            
            return (
              <motion.div
                key={`sparkle-${i}`}
                className="absolute"
                style={{ 
                  left: '50%', 
                  top: '50%',
                  marginLeft: '-12px',
                  marginTop: '-12px'
                }}
                initial={{ 
                  x: 0, 
                  y: 0,
                  opacity: 0,
                  scale: 0 
                }}
                animate={{ 
                  x: x,
                  y: y,
                  opacity: [0, 1, 0],
                  scale: [0, 1.2, 0],
                  rotate: [0, 180]
                }}
                transition={{ 
                  duration: 1.5,
                  delay: 0.2,
                  ease: 'easeOut'
                }}
              >
                <Sparkle 
                  size={24} 
                  weight="fill" 
                  style={{ color: level.color }}
                />
              </motion.div>
            )
          })}

          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{ 
              type: 'spring',
              stiffness: 200,
              damping: 15,
              duration: 0.6 
            }}
            className="relative max-w-sm w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              className="bg-gradient-to-br from-background via-background to-card rounded-2xl shadow-2xl p-8 border-4"
              style={{ borderColor: level.color }}
              animate={{ 
                boxShadow: [
                  `0 0 20px ${level.color}40`,
                  `0 0 40px ${level.color}60`,
                  `0 0 20px ${level.color}40`
                ]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            >
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-center space-y-4"
              >
                <motion.div
                  animate={{ 
                    scale: [1, 1.05, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                  className="flex justify-center"
                >
                  <div 
                    className="relative w-28 h-28 rounded-full flex items-center justify-center border-8 shadow-lg"
                    style={{ 
                      borderColor: level.color,
                      backgroundColor: `${level.color}20`
                    }}
                  >
                    {Icon && (
                      <Icon 
                        size={56} 
                        weight="duotone" 
                        className="text-foreground"
                      />
                    )}
                    
                    <motion.div
                      className="absolute -top-2 -right-2"
                      animate={{ 
                        rotate: [0, 360],
                        scale: [1, 1.2, 1]
                      }}
                      transition={{ 
                        duration: 3,
                        repeat: Infinity,
                        ease: 'linear'
                      }}
                    >
                      <Star 
                        size={32} 
                        weight="fill" 
                        className="text-yellow-400 drop-shadow-lg"
                      />
                    </motion.div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="space-y-2"
                >
                  <h2 className="text-2xl font-bold text-foreground">
                    🎉 Congratulations! 🎉
                  </h2>
                  
                  <div className="space-y-1">
                    <p className="text-lg font-semibold text-foreground">
                      {badgeName}
                    </p>
                    
                    <div className="flex items-center justify-center gap-2">
                      <div 
                        className="px-4 py-1.5 rounded-full font-bold text-sm shadow-md"
                        style={{ 
                          backgroundColor: level.color,
                          color: '#FFFFFF'
                        }}
                      >
                        {level.name} Level
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground mt-3">
                    You've achieved the {level.name} level!
                  </p>
                </motion.div>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
