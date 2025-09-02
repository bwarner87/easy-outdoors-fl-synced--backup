import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { MapTrifold, FlyingSaucer } from '@phosphor-icons/react'

interface LayerToggleProps {
  currentLayer: 'streets' | 'satellite'
  onLayerChange: (layer: 'streets' | 'satellite') => void
}

export default function LayerToggle({ currentLayer, onLayerChange }: LayerToggleProps) {
  return (
    <Card className="shadow-lg">
      <CardContent className="p-2">
        <div className="flex rounded-md overflow-hidden">
          <Button
            size="sm"
            variant={currentLayer === 'streets' ? 'default' : 'ghost'}
            className="rounded-r-none px-3 py-2"
            onClick={() => onLayerChange('streets')}
          >
            <MapTrifold size={16} className="mr-1" />
            Streets
          </Button>
          <Button
            size="sm"
            variant={currentLayer === 'satellite' ? 'default' : 'ghost'}
            className="rounded-l-none px-3 py-2"
            onClick={() => onLayerChange('satellite')}
          >
            <FlyingSaucer size={16} className="mr-1" />
            Satellite
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}