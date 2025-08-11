import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  MapPin, 
  Navigation, 
  Crosshair,
  Layers,
  Info
} from '@phosphor-icons/react'

export default function MapScreen() {
  const [layers, setLayers] = useState({
    trails: true,
    parking: true,
    restrooms: false,
    water: true
  })

  const toggleLayer = (layer: keyof typeof layers) => {
    setLayers(prev => ({ ...prev, [layer]: !prev[layer] }))
  }

  return (
    <div className="relative h-full">
      {/* Map Container */}
      <div className="h-full bg-gradient-to-br from-secondary/20 to-primary/20 flex items-center justify-center">
        <div className="text-center">
          <MapPin size={64} className="mx-auto text-primary mb-4" />
          <h3 className="text-xl font-semibold mb-2">Interactive Map</h3>
          <p className="text-muted-foreground mb-4">
            Full map integration with Mapbox coming soon
          </p>
          <div className="grid grid-cols-2 gap-4 max-w-sm">
            <Card className="p-4 text-center">
              <MapPin size={24} className="mx-auto mb-2 text-primary" />
              <p className="text-sm font-medium">15 Places</p>
              <p className="text-xs text-muted-foreground">In your area</p>
            </Card>
            <Card className="p-4 text-center">
              <Navigation size={24} className="mx-auto mb-2 text-accent" />
              <p className="text-sm font-medium">2.3 mi</p>
              <p className="text-xs text-muted-foreground">To nearest trail</p>
            </Card>
          </div>
        </div>
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 space-y-2">
        <Button size="icon" variant="secondary" className="shadow-lg">
          <Crosshair size={20} />
        </Button>
        <Button size="icon" variant="secondary" className="shadow-lg">
          <Layers size={20} />
        </Button>
      </div>

      {/* Layer Controls */}
      <Card className="absolute bottom-20 left-4 right-4 shadow-lg">
        <CardContent className="p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Layers size={16} />
            Map Layers
          </h4>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(layers).map(([layer, enabled]) => (
              <Button
                key={layer}
                variant={enabled ? "default" : "outline"}
                size="sm"
                onClick={() => toggleLayer(layer as keyof typeof layers)}
                className="justify-start"
              >
                {layer.charAt(0).toUpperCase() + layer.slice(1)}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Info */}
      <div className="absolute top-4 left-4">
        <Card className="shadow-lg">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 text-sm">
              <Info size={16} className="text-primary" />
              <span>Tap pins for details</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}