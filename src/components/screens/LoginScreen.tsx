import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft } from '@phosphor-icons/react'
import { toast } from 'sonner'

interface LoginScreenProps {
  onBack: () => void
  onLoginSuccess: (userData: {
    firstName: string
    lastName: string
    displayName: string
    email: string
  }) => void
  onForgotPassword: () => void
}

export default function LoginScreen({ onBack, onLoginSuccess, onForgotPassword }: LoginScreenProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email || !password) {
      toast.error('All fields are required')
      return
    }

    if (!email.includes('@')) {
      toast.error('Please enter a valid email address')
      return
    }

    setIsLoading(true)

    setTimeout(() => {
      const storedUsers = localStorage.getItem('easyOutdoorsUsers')
      const users = storedUsers ? JSON.parse(storedUsers) : []
      
      const user = users.find((u: any) => u.email === email && u.password === password)
      
      if (user) {
        toast.success('Login successful!')
        onLoginSuccess({
          firstName: user.firstName,
          lastName: user.lastName,
          displayName: user.displayName,
          email: user.email
        })
      } else {
        toast.error('Invalid email or password')
      }
      
      setIsLoading(false)
    }, 500)
  }

  return (
    <div className="h-full w-full bg-background flex flex-col">
      <div className="p-4 border-b border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="h-10 w-10 p-0"
        >
          <ArrowLeft size={24} />
        </Button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">Welcome Back</h2>
            <p className="text-muted-foreground">Log in to continue your adventure</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm font-medium">
                  Password <span className="text-destructive">*</span>
                </Label>
                <button
                  type="button"
                  onClick={onForgotPassword}
                  className="text-sm text-primary hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="Enter Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold mt-6"
              disabled={isLoading}
            >
              {isLoading ? 'Logging In...' : 'Log In'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
