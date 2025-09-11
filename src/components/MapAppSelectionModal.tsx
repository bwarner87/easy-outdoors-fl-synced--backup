import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { MapPin, Navigation } from '@phosphor-icons/react'
import { type MapApp } from '@/lib/mapDirections'

interface MapAppSelectionModalProps {
  isOpen: boolean
  onClose: () => void
  onSelectApp: (app: MapApp, rememberChoice: boolean) => void
  destinationName: string
}

export default function MapAppSelectionModal({
  isOpen,
  onClose,
  onSelectApp,
  destinationName
}: MapAppSelectionModalProps) {
  const [selectedApp, setSelectedApp] = useState<MapApp | null>(null)
  const [rememberChoice, setRememberChoice] = useState(true)

  const handleSelectApp = (app: MapApp) => {
    setSelectedApp(app)
    onSelectApp(app, rememberChoice)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm mx-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Navigation size={20} className="text-primary" />
            Get Directions
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 text-muted-foreground mb-2">
              <MapPin size={16} />
              <span className="text-sm">To: {destinationName}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Choose your preferred maps app:
            </p>
          </div>

          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full justify-start h-12"
              onClick={() => handleSelectApp('Apple Maps')}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <MapPin size={16} className="text-white" />
                </div>
                <span>Apple Maps</span>
              </div>
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start h-12"
              onClick={() => handleSelectApp('Google Maps')}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
                  <MapPin size={16} className="text-white" />
                </div>
                <span>Google Maps</span>
              </div>
            </Button>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="remember-choice"
              checked={rememberChoice}
              onChange={(e) => setRememberChoice(e.target.checked)}
              className="rounded border-border"
            />
            <label htmlFor="remember-choice" className="text-sm text-muted-foreground">
              Remember my choice for future directions
            </label>
          </div>

          <Button
            variant="outline"
            className="w-full"
            onClick={onClose}
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}