import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  MapPin, 
  Shield, 
  X, 
  CheckCircle, 
  AlertTriangle,
  Info
} from '@phosphor-icons/react'

interface LocationPermissionPromptProps {
  isOpen: boolean
  onClose: () => void
  onEnableLocation: () => void
  permissionState: 'prompt' | 'denied' | 'granted' | 'unsupported'
  error?: GeolocationPositionError | null
}

export default function LocationPermissionPrompt({ 
  isOpen, 
  onClose, 
  onEnableLocation, 
  permissionState,
  error 
}: LocationPermissionPromptProps) {
  const [showDetails, setShowDetails] = useState(false)

  const getPermissionContent = () => {
    switch (permissionState) {
      case 'prompt':
        return {
          title: 'Welcome to Easy Outdoors FL!',
          description: 'Enable location services to discover outdoor adventures near you',
          icon: <MapPin size={24} className="text-primary" />,
          content: (
            <div className="space-y-4">
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">Get the most out of your experience:</h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-600 flex-shrink-0" />
                    <span>Find outdoor places near you</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-600 flex-shrink-0" />
                    <span>Show your position on maps</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-600 flex-shrink-0" />
                    <span>Calculate distances to destinations</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-600 flex-shrink-0" />
                    <span>Get personalized recommendations</span>
                  </div>
                </div>
              </div>

              <Alert>
                <Shield size={16} />
                <AlertDescription className="text-xs">
                  Your location data stays private and is only used to enhance your experience. We never share your location with third parties.
                </AlertDescription>
              </Alert>

              <div className="flex gap-2">
                <Button onClick={onEnableLocation} className="flex-1">
                  <MapPin size={16} className="mr-2" />
                  Allow Location Access
                </Button>
                <Button variant="outline" onClick={onClose} size="sm">
                  Skip
                </Button>
              </div>
              
              <Button variant="ghost" onClick={() => setShowDetails(true)} size="sm" className="w-full text-xs">
                <Info size={14} className="mr-1" />
                Privacy Details
              </Button>
            </div>
          )
        }

      case 'denied':
        return {
          title: 'Location Access Blocked',
          description: 'Location services are currently disabled',
          icon: <AlertTriangle size={24} className="text-amber-500" />,
          content: (
            <div className="space-y-4">
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  You can still use the app, but some features will be limited without location access.
                </p>
                
                <div className="bg-muted/50 rounded-lg p-3">
                  <h4 className="font-semibold text-sm mb-2">To enable location:</h4>
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p>1. Click the location icon in your browser's address bar</p>
                    <p>2. Select "Allow" for this site</p>
                    <p>3. Refresh the page</p>
                  </div>
                </div>
              </div>

              <Alert>
                <Info size={16} />
                <AlertDescription className="text-xs">
                  Without location access, you can still browse all outdoor places but won't see distances or your position on maps.
                </AlertDescription>
              </Alert>

              <div className="flex gap-2">
                <Button onClick={onClose} variant="outline" className="flex-1">
                  Continue Without Location
                </Button>
                <Button onClick={() => window.location.reload()} size="sm">
                  Refresh Page
                </Button>
              </div>
            </div>
          )
        }

      case 'unsupported':
        return {
          title: 'Location Not Available',
          description: 'Your browser doesn\'t support location services',
          icon: <AlertTriangle size={24} className="text-red-500" />,
          content: (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Location services aren't supported on this device or browser. You can still explore all outdoor places in Florida!
              </p>
              
              <Alert>
                <Info size={16} />
                <AlertDescription className="text-xs">
                  Try using a modern browser like Chrome, Firefox, or Safari for the best experience.
                </AlertDescription>
              </Alert>

              <Button onClick={onClose} className="w-full">
                Continue Browsing
              </Button>
            </div>
          )
        }

      default:
        return {
          title: 'Location Services',
          description: 'Location access is enabled',
          icon: <CheckCircle size={24} className="text-green-600" />,
          content: (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Great! You'll now see your position on maps and get personalized recommendations.
              </p>
              <Button onClick={onClose} className="w-full">
                Continue
              </Button>
            </div>
          )
        }
    }
  }

  const { title, description, icon, content } = getPermissionContent()

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-sm mx-auto">
          <DialogHeader className="text-center">
            <div className="flex justify-center mb-3">
              {icon}
            </div>
            <DialogTitle className="text-lg">{title}</DialogTitle>
            <DialogDescription className="text-sm">
              {description}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {content}
          </div>
        </DialogContent>
      </Dialog>

      {/* Detailed information dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle className="text-lg">Privacy & Location Data</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-semibold mb-2">What we collect:</h4>
              <ul className="space-y-1 text-muted-foreground ml-4 list-disc">
                <li>Your current latitude and longitude</li>
                <li>Location accuracy information</li>
                <li>Timestamp of location updates</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-2">How we use it:</h4>
              <ul className="space-y-1 text-muted-foreground ml-4 list-disc">
                <li>Show your position on maps</li>
                <li>Calculate distances to places</li>
                <li>Find nearby outdoor activities</li>
                <li>Cache last known location locally</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-2">Your privacy:</h4>
              <ul className="space-y-1 text-muted-foreground ml-4 list-disc">
                <li>Location data stays on your device</li>
                <li>No sharing with third parties</li>
                <li>You can disable anytime in browser settings</li>
                <li>Data is automatically cleared when you clear browser data</li>
              </ul>
            </div>

            <Button onClick={() => setShowDetails(false)} className="w-full">
              Got It
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}