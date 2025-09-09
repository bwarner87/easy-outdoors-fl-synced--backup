/**
 * Enhanced useKV hook that automatically monitors all operations
 */
import { useState, useEffect, useCallback } from 'react'
import { kvMonitor } from '@/lib/kvMonitor'

export function useKV<T>(
  key: string, 
  defaultValue: T,
  component?: string
): [T, (value: T | ((current: T) => T)) => void, () => void] {
  const [value, setValue] = useState<T>(defaultValue)
  const [isLoaded, setIsLoaded] = useState(false)

  // Auto-detect component name from call stack if not provided
  const componentName = component || (() => {
    const stack = new Error().stack
    const match = stack?.match(/at (\w+)/g)?.[2] // Get third frame (caller)
    return match?.replace('at ', '') || 'Unknown'
  })()

  // Load initial value
  useEffect(() => {
    let isMounted = true
    
    const loadValue = async () => {
      const opId = kvMonitor.startOperation('get', key, componentName)
      
      try {
        const stored = await spark.kv.get<T>(key)
        const dataSize = stored ? JSON.stringify(stored).length : 0
        kvMonitor.completeOperation(opId, dataSize)
        
        if (isMounted) {
          setValue(stored !== undefined ? stored : defaultValue)
          setIsLoaded(true)
        }
      } catch (error) {
        kvMonitor.failOperation(opId, error instanceof Error ? error.message : 'Unknown error')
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
  }, [key, defaultValue, componentName])

  // Set value function
  const setValueWrapper = useCallback(async (newValue: T | ((current: T) => T)) => {
    const resolvedValue = typeof newValue === 'function' 
      ? (newValue as (current: T) => T)(value) 
      : newValue

    setValue(resolvedValue)

    const opId = kvMonitor.startOperation('set', key, componentName)
    
    try {
      await spark.kv.set(key, resolvedValue)
      const dataSize = JSON.stringify(resolvedValue).length
      kvMonitor.completeOperation(opId, dataSize)
    } catch (error) {
      kvMonitor.failOperation(opId, error instanceof Error ? error.message : 'Unknown error')
      console.error(`Error setting KV value for key "${key}":`, error)
      
      // Revert to previous value on error
      setValue(value)
    }
  }, [key, value, componentName])

  // Delete function
  const deleteValue = useCallback(async () => {
    setValue(defaultValue)
    
    const opId = kvMonitor.startOperation('delete', key, componentName)
    
    try {
      await spark.kv.delete(key)
      kvMonitor.completeOperation(opId)
    } catch (error) {
      kvMonitor.failOperation(opId, error instanceof Error ? error.message : 'Unknown error')
      console.error(`Error deleting KV value for key "${key}":`, error)
    }
  }, [key, defaultValue, componentName])

  return [isLoaded ? value : defaultValue, setValueWrapper, deleteValue]
}

// Alias for backward compatibility with @github/spark/hooks
export { useKV as useKV }