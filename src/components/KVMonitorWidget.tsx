/**
 * Small widget to show real-time KV operation count
 */
import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { kvMonitor } from '@/lib/kvMonitor'

interface KVMonitorWidgetProps {
  className?: string
}

export default function KVMonitorWidget({ className = '' }: KVMonitorWidgetProps) {
  const [operationCount, setOperationCount] = useState(0)
  const [recentOperations, setRecentOperations] = useState(0)

  useEffect(() => {
    const updateCounts = () => {
      const metrics = kvMonitor.getMetrics()
      setOperationCount(metrics.totalOperations)
      
      // Count operations in the last 10 seconds
      const tenSecondsAgo = Date.now() - 10000
      const recent = kvMonitor.getOperations().filter(op => op.timestamp > tenSecondsAgo)
      setRecentOperations(recent.length)
    }

    // Update immediately
    updateCounts()

    // Update every 2 seconds
    const interval = setInterval(updateCounts, 2000)
    
    return () => clearInterval(interval)
  }, [])

  if (operationCount === 0) return null

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">
        KV: {operationCount}
      </Badge>
      {recentOperations > 0 && (
        <Badge variant="default" className="text-[10px] px-1 py-0 h-4 animate-pulse">
          +{recentOperations}
        </Badge>
      )}
    </div>
  )
}