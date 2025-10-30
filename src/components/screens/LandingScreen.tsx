import { Button } from '@/components/ui/button'
import heroImage from '@/assets/images/Hero_Image_(without_Hikers_at_Springs).png'

interface LandingScreenProps {
  onLogin: () => void
  onSignup: () => void
}

export default function LandingScreen({ onLogin, onSignup }: LandingScreenProps) {
  return (
    <div className="h-full w-full relative flex flex-col">
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/60" />
      </div>

      <div className="relative z-10 flex flex-col h-full">
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">
              Easy Outdoors FL
            </h1>
            <p className="text-white/90 text-lg drop-shadow">
              Discover Florida's natural beauty
            </p>
          </div>

          <div className="w-full max-w-sm space-y-3">
            <Button
              onClick={onLogin}
              className="w-full h-12 text-base font-semibold"
              size="lg"
            >
              Log In
            </Button>
            <Button
              onClick={onSignup}
              variant="secondary"
              className="w-full h-12 text-base font-semibold"
              size="lg"
            >
              Sign Up
            </Button>
            <p className="text-white/80 text-xs text-center pt-2 drop-shadow">
              By creating an account or continuing to use Easy Outdoors FL, you agree to our{' '}
              <a 
                href="https://easyoutdoorsfl.com/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="underline hover:text-white transition-colors"
              >
                Terms of Service
              </a>
              {' '}and{' '}
              <a 
                href="https://easyoutdoorsfl.com/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="underline hover:text-white transition-colors"
              >
                Privacy Policy
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
