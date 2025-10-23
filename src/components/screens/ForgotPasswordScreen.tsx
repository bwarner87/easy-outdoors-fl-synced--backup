import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft, CheckCircle } from '@phosphor-icons/react'
import { toast } from 'sonner'

interface ForgotPasswordScreenProps {
  onBack: () => void
}

export default function ForgotPasswordScreen({ onBack }: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const [verificationCode, setVerificationCode] = useState('')
  const [generatedCode, setGeneratedCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [step, setStep] = useState<'email' | 'verify' | 'reset'>('email')

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email) {
      toast.error('Please enter your email address')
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
      
      const userExists = users.find((u: any) => u.email === email)
      
      if (userExists) {
        const code = Math.floor(100000 + Math.random() * 900000).toString()
        setGeneratedCode(code)
        console.log('Password reset code:', code)
        setEmailSent(true)
        setStep('verify')
        toast.success('Verification code sent to your email')
      } else {
        toast.error('No account found with this email address')
      }
      
      setIsLoading(false)
    }, 500)
  }

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!verificationCode) {
      toast.error('Please enter the verification code')
      return
    }

    if (verificationCode !== generatedCode) {
      toast.error('Invalid verification code')
      return
    }

    setStep('reset')
    toast.success('Code verified! Please enter your new password')
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newPassword || !confirmPassword) {
      toast.error('Please fill in all fields')
      return
    }

    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setIsLoading(true)

    setTimeout(() => {
      const storedUsers = localStorage.getItem('easyOutdoorsUsers')
      const users = storedUsers ? JSON.parse(storedUsers) : []
      
      const userIndex = users.findIndex((u: any) => u.email === email)
      
      if (userIndex !== -1) {
        users[userIndex].password = newPassword
        localStorage.setItem('easyOutdoorsUsers', JSON.stringify(users))
        toast.success('Password reset successful!')
        setTimeout(() => {
          onBack()
        }, 1000)
      } else {
        toast.error('An error occurred. Please try again.')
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
          {step === 'email' && (
            <>
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-foreground mb-2">Forgot Password?</h2>
                <p className="text-muted-foreground">Enter your email to receive a verification code</p>
              </div>

              <form onSubmit={handleSendCode} className="space-y-4">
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

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold mt-6"
                  disabled={isLoading}
                >
                  {isLoading ? 'Sending...' : 'Send Verification Code'}
                </Button>
              </form>
            </>
          )}

          {step === 'verify' && (
            <>
              <div className="text-center mb-8">
                <div className="flex justify-center mb-4">
                  <CheckCircle size={48} className="text-primary" weight="fill" />
                </div>
                <h2 className="text-3xl font-bold text-foreground mb-2">Check Your Email</h2>
                <p className="text-muted-foreground">
                  We've sent a verification code to <span className="font-medium text-foreground">{email}</span>
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  (Check console for demo code)
                </p>
              </div>

              <form onSubmit={handleVerifyCode} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="code" className="text-sm font-medium">
                    Verification Code <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="code"
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    required
                    maxLength={6}
                    className="h-12 text-center text-2xl tracking-widest"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold mt-6"
                >
                  Verify Code
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => setStep('email')}
                >
                  Use a different email
                </Button>
              </form>
            </>
          )}

          {step === 'reset' && (
            <>
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-foreground mb-2">Reset Password</h2>
                <p className="text-muted-foreground">Enter your new password</p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-sm font-medium">
                    New Password <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    className="h-12"
                  />
                  <p className="text-xs text-muted-foreground">Must be at least 6 characters</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium">
                    Confirm Password <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="h-12"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold mt-6"
                  disabled={isLoading}
                >
                  {isLoading ? 'Resetting...' : 'Reset Password'}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
