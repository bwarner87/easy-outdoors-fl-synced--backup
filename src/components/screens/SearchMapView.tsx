import React from 'react'
import { Card, CardContent } from '@/components/ui/card'

export default function SearchMapView() {
  return (
    <div className="flex-1 bg-background">
      <Card className="m-4 p-0">
        <CardContent className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Map View</h2>
          <p className="text-muted-foreground">Map functionality coming soon.</p>
        </CardContent>
      </Card>
    </div>
  )
}