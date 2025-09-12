import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Download, Trash, RefreshCw } from '@phosphor-icons/react'
import { kvMonitor, type KVOperation, type KVMetrics } from '@/lib/kvMonitor'

interface KVAnalyticsScreenProps {
  onBack: () => void
}

export default function KVAnalyticsScreen({ onBack }: KVAnalyticsScreenProps) {
  const [metrics, setMetrics] = useState<KVMetrics | null>(null)
  const [operations, setOperations] = useState<KVOperation[]>([])
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [refreshCount, setRefreshCount] = useState(0)
  const [hasSampleData, setHasSampleData] = useState(false)

  // Auto-refresh data every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refreshData()
    }, 5000)

    // Initial load
    refreshData()

    return () => clearInterval(interval)
  }, [refreshCount])

  // Add some sample data on first load if no real data exists
  useEffect(() => {
    if (metrics?.totalOperations === 0 && !hasSampleData) {
      generateSampleData()
      setHasSampleData(true)
    }
  }, [metrics, hasSampleData])

  const generateSampleData = () => {
    // Generate sample KV operations for demonstration
    const sampleKeys = [
      'currentScreen', 'favoritePlaces', 'favoritePOIs', 'searchQuery', 
      'searchFilters', 'userLocation', 'selectedUserLocation', 'searchResults',
      'userPreferences', 'privacySettings', 'notificationSettings'
    ]
    
    const operations = ['get', 'set', 'delete'] as const
    const components = ['App', 'HomeScreen', 'SearchScreen', 'ProfileScreen', 'PlaceDetailScreen']
    
    // Generate 25 sample operations
    for (let i = 0; i < 25; i++) {
      const key = sampleKeys[Math.floor(Math.random() * sampleKeys.length)]
      const operation = operations[Math.floor(Math.random() * operations.length)]
      const component = components[Math.floor(Math.random() * components.length)]
      const success = Math.random() > 0.1 // 90% success rate
      
      const opId = kvMonitor.startOperation(operation, key, component)
      
      setTimeout(() => {
        if (success) {
          kvMonitor.completeOperation(opId, Math.floor(Math.random() * 2000))
        } else {
          kvMonitor.failOperation(opId, 'Sample error for demonstration')
        }
      }, Math.random() * 10)
    }
    
    // Refresh after generating sample data
    setTimeout(() => {
      refreshData()
    }, 100)
  }

  const handleExportData = () => {
    const data = kvMonitor.exportData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kv-analytics-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all KV monitoring data?')) {
      kvMonitor.clear()
      setHasSampleData(false)
      refreshData()
    }
  }

  const refreshData = () => {
    try {
      const newMetrics = kvMonitor.getMetrics()
      const newOperations = kvMonitor.getRecentOperations(100)
      
      setMetrics(newMetrics)
      setOperations(newOperations)
      
      // Log for debugging
      console.log('KV Analytics - Metrics:', newMetrics)
      console.log('KV Analytics - Operations count:', newOperations.length)
    } catch (error) {
      console.error('Error refreshing KV analytics data:', error)
      // Set default empty state on error
      setMetrics({
        totalOperations: 0,
        operationsByType: {},
        averageDuration: 0,
        errorCount: 0,
        keyUsage: {},
        dailyOperations: {}
      })
      setOperations([])
    }
  }

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`
    return `${(ms / 1000).toFixed(2)}s`
  }

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes}B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
  }

  const filteredOperations = selectedKey 
    ? operations.filter(op => op.key === selectedKey)
    : operations
  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="bg-background/95 backdrop-blur-sm border-b border-border p-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="h-8 w-8 p-0"
            >
              <ArrowLeft size={16} />
            </Button>
            <div>
              <h1 className="text-lg font-semibold">KV Analytics</h1>
              <p className="text-sm text-muted-foreground">Monitor KV operations and performance</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRefreshCount(c => c + 1)}
              className="h-8"
            >
              <RefreshCw size={14} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                generateSampleData()
              }}
              className="h-8"
            >
              Sample
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportData}
              className="h-8"
            >
              <Download size={14} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearData}
              className="h-8 text-destructive"
            >
              <Trash size={14} />
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Debug Info */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Debug Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs space-y-1">
              <div>Monitor enabled: {kvMonitor ? 'Yes' : 'No'}</div>
              <div>Operations loaded: {operations.length}</div>
              <div>Metrics available: {metrics ? 'Yes' : 'No'}</div>
              <div>Last refresh: {new Date().toLocaleTimeString()}</div>
            </div>
          </CardContent>
        </Card>

        {/* Metrics Overview */}
        {metrics && (
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Total Operations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics.totalOperations}</div>
                <div className="text-xs text-muted-foreground">
                  {metrics.errorCount} errors ({((metrics.errorCount / metrics.totalOperations) * 100).toFixed(1)}%)
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Avg Duration</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatDuration(metrics.averageDuration)}</div>
                <div className="text-xs text-muted-foreground">
                  Per successful operation
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Operations by Type */}
        {metrics && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Operations by Type</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {Object.entries(metrics.operationsByType).map(([type, count]) => (
                  <Badge key={type} variant="secondary">
                    {type}: {count}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Key Usage */}
        {metrics && Object.keys(metrics.keyUsage).length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Most Used Keys</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(metrics.keyUsage)
                  .sort(([,a], [,b]) => b - a)
                  .slice(0, 10)
                  .map(([key, count]) => (
                    <div key={key} className="flex items-center justify-between">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedKey(selectedKey === key ? null : key)}
                        className="h-auto p-1 text-left justify-start"
                      >
                        <span className="truncate max-w-[150px] text-xs">{key}</span>
                      </Button>
                      <Badge variant="outline" className="text-xs">
                        {count}
                      </Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Operations */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">
              Recent Operations
              {selectedKey && (
                <Badge variant="outline" className="ml-2 text-xs">
                  Filtered: {selectedKey}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredOperations.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  No operations recorded yet
                </div>
              ) : (
                filteredOperations
                  .slice()
                  .reverse()
                  .map((op) => (
                    <div
                      key={op.id}
                      className={`p-3 rounded-lg border text-xs space-y-1 ${
                        op.success ? 'bg-card' : 'bg-destructive/5 border-destructive/20'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant={op.success ? 'default' : 'destructive'} className="text-xs">
                            {op.operation}
                          </Badge>
                          {op.component && (
                            <Badge variant="outline" className="text-xs">
                              {op.component}
                            </Badge>
                          )}
                        </div>
                        <span className="text-muted-foreground">
                          {new Date(op.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      
                      {op.key && (
                        <div className="text-muted-foreground">
                          Key: <span className="font-mono">{op.key}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span>
                          {op.duration !== undefined && `Duration: ${formatDuration(op.duration)}`}
                          {op.dataSize !== undefined && ` • Size: ${formatBytes(op.dataSize)}`}
                        </span>
                        {op.error && (
                          <span className="text-destructive text-xs">Error: {op.error}</span>
                        )}
                      </div>
                    </div>
                  ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Daily Operations Chart */}
        {metrics && Object.keys(metrics.dailyOperations).length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Daily Operations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(metrics.dailyOperations)
                  .sort()
                  .slice(-7) // Show last 7 days
                  .map(([date, count]) => (
                    <div key={date} className="flex items-center justify-between text-sm">
                      <span>{date}</span>
                      <Badge variant="secondary">{count}</Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}