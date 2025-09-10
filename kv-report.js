#!/usr/bin/env node

// KV Metrics Reporting Script
// ...existing code...
import { kvMonitor } from '../src/lib/kvMonitor'

async function report() {
  const metrics = kvMonitor.getMetrics()
  console.log('KV Metrics summary:', JSON.stringify(metrics, null, 2))

  const keyCounts = Object.entries(metrics.keyUsage || {}).sort((a,b) => (b[1] as number) - (a[1] as number)).slice(0,20)
  console.log('Top keys:', keyCounts)

  const ops = kvMonitor.getOperations()
  const compCounts = ops.reduce((acc: Record<string, number>, op) => {
    const c = (op.component as string) || 'unknown'
    acc[c] = (acc[c] || 0) + 1
    return acc
  }, {})
  console.log('Top components:', Object.entries(compCounts).sort((a,b) => b[1]-a[1]).slice(0,20))

  const suspectKeys = ['user-location','location-permission-prompted']
  for (const k of suspectKeys) {
    const opsForKey = kvMonitor.getOperationsForKey?.(k) ?? []
    console.log(`Recent ops for ${k}:`, opsForKey.slice(-20))
  }

  console.log('Exported operations count:', kvMonitor.exportData?.().operations.length ?? 'n/a')
}

report().catch(e => { console.error(e); process.exit(1) })
// ...existing code...