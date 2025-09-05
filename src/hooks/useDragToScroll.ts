import { useRef, useCallback } from 'react'

export function useDragToScroll() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)
  const hasDragged = useRef(false)
  const startX = useRef(0)
  const scrollLeft = useRef(0)
  const dragThreshold = 5 // Minimum pixel movement to consider it a drag

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!scrollRef.current) return
    
    isDragging.current = true
    hasDragged.current = false
    startX.current = e.pageX - scrollRef.current.offsetLeft
    scrollLeft.current = scrollRef.current.scrollLeft
    
    // Add dragging cursor
    scrollRef.current.style.cursor = 'grabbing'
    
    // Prevent text selection during drag
    e.preventDefault()
  }, [])

  const handleMouseLeave = useCallback(() => {
    if (!scrollRef.current) return
    
    isDragging.current = false
    hasDragged.current = false
    scrollRef.current.style.cursor = 'grab'
  }, [])

  const handleMouseUp = useCallback(() => {
    if (!scrollRef.current) return
    
    isDragging.current = false
    scrollRef.current.style.cursor = 'grab'
    
    // Reset drag state after a short delay to allow click events to process
    setTimeout(() => {
      hasDragged.current = false
    }, 50)
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current || !scrollRef.current) return
    
    const x = e.pageX - scrollRef.current.offsetLeft
    const walk = x - startX.current
    
    // Check if movement exceeds drag threshold
    if (Math.abs(walk) > dragThreshold) {
      hasDragged.current = true
    }
    
    if (hasDragged.current) {
      e.preventDefault()
      scrollRef.current.scrollLeft = scrollLeft.current - walk * 2 // Scroll speed multiplier
    }
  }, [])

  const handleClick = useCallback((e: React.MouseEvent) => {
    // Only prevent click if we actually dragged (moved beyond threshold)
    if (hasDragged.current) {
      e.preventDefault()
      e.stopPropagation()
      return
    }
    
    // Allow click events to bubble up to child elements (like cards)
    // This ensures card clicks work when no drag occurred
  }, [])

  // Touch support for mobile devices
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!scrollRef.current) return
    
    isDragging.current = true
    hasDragged.current = false
    startX.current = e.touches[0].pageX - scrollRef.current.offsetLeft
    scrollLeft.current = scrollRef.current.scrollLeft
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging.current || !scrollRef.current) return
    
    const x = e.touches[0].pageX - scrollRef.current.offsetLeft
    const walk = x - startX.current
    
    // Check if movement exceeds drag threshold
    if (Math.abs(walk) > dragThreshold) {
      hasDragged.current = true
    }
    
    if (hasDragged.current) {
      scrollRef.current.scrollLeft = scrollLeft.current - walk * 1.5 // Slower for touch
    }
  }, [])

  const handleTouchEnd = useCallback(() => {
    isDragging.current = false
    
    // Reset drag state after a short delay to allow click events to process
    setTimeout(() => {
      hasDragged.current = false
    }, 50)
  }, [])

  const dragProps = {
    ref: scrollRef,
    onMouseDown: handleMouseDown,
    onMouseLeave: handleMouseLeave,
    onMouseUp: handleMouseUp,
    onMouseMove: handleMouseMove,
    onClick: handleClick,
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
    style: { 
      cursor: 'grab', 
      userSelect: 'none' as const,
      WebkitOverflowScrolling: 'touch' as const,
      scrollBehavior: 'smooth' as const
    }
  }

  return dragProps
}