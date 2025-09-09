/**
 * KV Monitor - Tracks and logs all KV operations for performance analysis
 */

export interface KVOperation {
  id: string
  operation: 'get' | 'set' | 'delete' | 'keys'
  key?: string
  timestamp: number
  duration?: number
  success: boolean
  error?: string
  dataSize?: number
  component?: string
}

export interface KVMetrics {
  totalOperations: number
  operationsByType: Record<string, number>
  averageDuration: number
  errorCount: number
  keyUsage: Record<string, number>
  dailyOperations: Record<string, number>
}

class KVMonitor {
  private operations: KVOperation[] = []
  private isEnabled = true
  private persistenceKey = 'kv-monitor-operations'
  private lastPersist = 0
  private persistInterval = 30000 // Persist every 30 seconds
  
  constructor() {
    // Load existing operations from storage on startup
    this.loadPersistedOperations()
    
    // Auto-persist operations periodically
    setInterval(() => {
      this.persistOperations()
    }, this.persistInterval)
    
    // Clean up operations when they get too large
    setInterval(() => {
      this.pruneOperations(1000) // Keep last 1000 operations
    }, 60000) // Check every minute
  }
  
  // Load operations from KV storage
  private async loadPersistedOperations(): Promise<void> {
    try {
      const stored = await spark.kv.get<KVOperation[]>(this.persistenceKey)
      if (stored && Array.isArray(stored)) {
        this.operations = stored
      }
    } catch (error) {
      console.warn('Failed to load persisted KV operations:', error)
    }
  }
  
  // Persist operations to KV storage
  private async persistOperations(): Promise<void> {
    if (Date.now() - this.lastPersist < this.persistInterval) return
    
    try {
      await spark.kv.set(this.persistenceKey, this.operations)
      this.lastPersist = Date.now()
    } catch (error) {
      console.warn('Failed to persist KV operations:', error)
    }
  }
  
  // Generate unique ID for each operation
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  // Get current date string for daily tracking
  private getCurrentDate(): string {
    return new Date().toISOString().split('T')[0]
  }

  // Log an operation start
  startOperation(operation: 'get' | 'set' | 'delete' | 'keys', key?: string, component?: string): string {
    if (!this.isEnabled) return ''
    
    const id = this.generateId()
    const op: KVOperation = {
      id,
      operation,
      key,
      timestamp: Date.now(),
      success: false,
      component
    }
    
    this.operations.push(op)
    return id
  }

  // Complete an operation (success)
  completeOperation(id: string, dataSize?: number): void {
    if (!this.isEnabled || !id) return
    
    const operation = this.operations.find(op => op.id === id)
    if (operation) {
      operation.success = true
      operation.duration = Date.now() - operation.timestamp
      operation.dataSize = dataSize
    }
  }

  // Mark an operation as failed
  failOperation(id: string, error: string): void {
    if (!this.isEnabled || !id) return
    
    const operation = this.operations.find(op => op.id === id)
    if (operation) {
      operation.success = false
      operation.duration = Date.now() - operation.timestamp
      operation.error = error
    }
  }

  // Get all operations
  getOperations(): KVOperation[] {
    return [...this.operations]
  }

  // Get metrics summary
  getMetrics(): KVMetrics {
    const successfulOps = this.operations.filter(op => op.success && op.duration !== undefined)
    const totalDuration = successfulOps.reduce((sum, op) => sum + (op.duration || 0), 0)
    
    // Count operations by type
    const operationsByType = this.operations.reduce((acc, op) => {
      acc[op.operation] = (acc[op.operation] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    // Count key usage
    const keyUsage = this.operations.reduce((acc, op) => {
      if (op.key) {
        acc[op.key] = (acc[op.key] || 0) + 1
      }
      return acc
    }, {} as Record<string, number>)

    // Count daily operations
    const dailyOperations = this.operations.reduce((acc, op) => {
      const date = new Date(op.timestamp).toISOString().split('T')[0]
      acc[date] = (acc[date] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return {
      totalOperations: this.operations.length,
      operationsByType,
      averageDuration: successfulOps.length > 0 ? totalDuration / successfulOps.length : 0,
      errorCount: this.operations.filter(op => !op.success).length,
      keyUsage,
      dailyOperations
    }
  }

  // Get operations for a specific key
  getOperationsForKey(key: string): KVOperation[] {
    return this.operations.filter(op => op.key === key)
  }

  // Get operations by component
  getOperationsByComponent(component: string): KVOperation[] {
    return this.operations.filter(op => op.component === component)
  }

  // Get recent operations (last N operations)
  getRecentOperations(count: number = 50): KVOperation[] {
    return this.operations.slice(-count)
  }

  // Clear old operations (keep last N operations)
  pruneOperations(keepCount: number = 1000): void {
    if (this.operations.length > keepCount) {
      this.operations = this.operations.slice(-keepCount)
    }
  }

  // Export data for analysis
  exportData(): {
    operations: KVOperation[]
    metrics: KVMetrics
    exportTime: string
  } {
    return {
      operations: this.getOperations(),
      metrics: this.getMetrics(),
      exportTime: new Date().toISOString()
    }
  }

  // Enable/disable monitoring
  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled
  }

  // Clear all data
  clear(): void {
    this.operations = []
    // Also clear persisted data
    spark.kv.delete(this.persistenceKey).catch(error => {
      console.warn('Failed to clear persisted KV operations:', error)
    })
  }
  
  // Force persist operations now
  async forcePersist(): Promise<void> {
    await this.persistOperations()
  }
}

// Global monitor instance
export const kvMonitor = new KVMonitor()

// Wrapper for spark.kv operations with monitoring
export const monitoredKV = {
  async get<T>(key: string, component?: string): Promise<T | undefined> {
    const opId = kvMonitor.startOperation('get', key, component)
    try {
      const result = await spark.kv.get<T>(key)
      const dataSize = result ? JSON.stringify(result).length : 0
      kvMonitor.completeOperation(opId, dataSize)
      return result
    } catch (error) {
      kvMonitor.failOperation(opId, error instanceof Error ? error.message : 'Unknown error')
      throw error
    }
  },

  async set<T>(key: string, value: T, component?: string): Promise<void> {
    const opId = kvMonitor.startOperation('set', key, component)
    try {
      await spark.kv.set(key, value)
      const dataSize = JSON.stringify(value).length
      kvMonitor.completeOperation(opId, dataSize)
    } catch (error) {
      kvMonitor.failOperation(opId, error instanceof Error ? error.message : 'Unknown error')
      throw error
    }
  },

  async delete(key: string, component?: string): Promise<void> {
    const opId = kvMonitor.startOperation('delete', key, component)
    try {
      await spark.kv.delete(key)
      kvMonitor.completeOperation(opId)
    } catch (error) {
      kvMonitor.failOperation(opId, error instanceof Error ? error.message : 'Unknown error')
      throw error
    }
  },

  async keys(component?: string): Promise<string[]> {
    const opId = kvMonitor.startOperation('keys', undefined, component)
    try {
      const result = await spark.kv.keys()
      const dataSize = JSON.stringify(result).length
      kvMonitor.completeOperation(opId, dataSize)
      return result
    } catch (error) {
      kvMonitor.failOperation(opId, error instanceof Error ? error.message : 'Unknown error')
      throw error
    }
  }
}

// Enhanced useKV hook with monitoring
import { useState, useEffect, useCallback } from 'react'

export function useMonitoredKV<T>(
  key: string, 
  defaultValue: T,
  component?: string
): [T, (value: T | ((current: T) => T)) => void, () => void] {
  const [value, setValue] = useState<T>(defaultValue)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load initial value
  useEffect(() => {
    let isMounted = true
    
    const loadValue = async () => {
      try {
        const stored = await monitoredKV.get<T>(key, component)
        if (isMounted) {
          setValue(stored !== undefined ? stored : defaultValue)
          setIsLoaded(true)
        }
      } catch (error) {
        console.error(`Error loading KV value for key "${key}":`, error)
        if (isMounted) {
          setValue(defaultValue)
          setIsLoaded(true)
        }
      }
    }

    loadValue()

    return () => {
      isMounted = false
    }
  }, [key, defaultValue, component])

  // Set value function
  const setValueWrapper = useCallback(async (newValue: T | ((current: T) => T)) => {
    const resolvedValue = typeof newValue === 'function' 
      ? (newValue as (current: T) => T)(value) 
      : newValue

    setValue(resolvedValue)

    try {
      await monitoredKV.set(key, resolvedValue, component)
    } catch (error) {
      console.error(`Error setting KV value for key "${key}":`, error)
      // Revert to previous value on error
      setValue(value)
    }
  }, [key, value, component])

  // Delete function
  const deleteValue = useCallback(async () => {
    setValue(defaultValue)
    
    try {
      await monitoredKV.delete(key, component)
    } catch (error) {
      console.error(`Error deleting KV value for key "${key}":`, error)
    }
  }, [key, defaultValue, component])

  return [isLoaded ? value : defaultValue, setValueWrapper, deleteValue]
}