import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { 
  User, 
  Settings, 
  Bell,
  Shield,
  Download,
  PencilSimple,
  Eye,
  EyeSlash,
  SignOut,
  Article
} from '@phosphor-icons/react'
import { getDesignationNames, getPlaceById, getPOIById, getTaxonomyById, type Place, type POI } from '@/lib/data'

interface ProfileScreenProps {
  onPlaceSelect?: (place: Place) => void
  onPOISelect?: (poi: POI) => void
  onSignOut?: () => void
  onNavigateToLeaveNoTrace?: () => void
}

export default function ProfileScreen({ onPlaceSelect, onPOISelect, onSignOut, onNavigateToLeaveNoTrace }: ProfileScreenProps) {
  const [user, setUser] = useKV('currentUser', {
    name: 'Nature Explorer',
    firstName: '',
    lastName: '',
    email: 'explorer@example.com',
    avatar: null,
    joinDate: '2024-01-01',
    bio: ''
  })

  const [userPassword, setUserPassword] = useKV('userPassword', '')
  const [showPassword, setShowPassword] = useState(false)
  const [hasReadLeaveNoTrace] = useKV<boolean>('hasReadLeaveNoTrace', false)

  const [safetyContact, setSafetyContact] = useKV('safetyContact', {
    name: '',
    email: '',
    phone: ''
  })

  const [preferences, setPreferences] = useKV('userPreferences', {
    activities: ['hiking', 'photography', 'birding'],
    travelEnabled: false,
    distanceMode: 'distance' as 'distance' | 'time',
    distance: 25,
    driveTimeHours: 0,
    driveTimeMinutes: 30,
    accessibility: false,
    pets: 1,
    kids: 0
  })

  const [privacy, setPrivacy] = useKV('privacySettings', {
    profileVisible: true,
    showAccomplishments: true,
    allowFollows: true,
    shareLocation: false
  })

  const [notifications, setNotifications] = useKV('notificationSettings', {
    pushEnabled: true,
    weatherAlerts: true,
    newPlaces: false,
    socialUpdates: true
  })

  const [userSettings, setUserSettings] = useKV('userSettings', {
    defaultMapsApp: 'None'
  })



  const [activeTab, setActiveTab] = useKV('profileActiveTab', 'profile')
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    if (activeTab === 'settings') {
      setTimeout(() => {
        const outdoorPrefsElement = document.getElementById('outdoor-preferences-section')
        if (outdoorPrefsElement) {
          outdoorPrefsElement.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 100)
    }
  }, [activeTab])

  const updatePreference = (key: string, value: any) => {
    setPreferences(prev => ({ ...prev, [key]: value }))
  }

  const updatePrivacy = (key: string, value: boolean) => {
    setPrivacy(prev => ({ ...prev, [key]: value }))
  }

  const updateNotifications = (key: string, value: boolean) => {
    setNotifications(prev => ({ ...prev, [key]: value }))
  }

  const updateUserSettings = (key: string, value: string) => {
    setUserSettings(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="p-2">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 mb-2">
          <TabsTrigger value="profile" className="text-xs">Profile</TabsTrigger>
          <TabsTrigger value="settings" className="text-xs">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-2">
          {/* Profile Header */}
          <Card className="relative">
            <CardContent className="p-4 text-center">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => onNavigateToLeaveNoTrace?.()}
                    className="absolute top-4 right-4 flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center border-4 transition-all hover:scale-110 cursor-pointer"
                    style={{
                      borderColor: hasReadLeaveNoTrace ? '#007A3D' : '#E7E5E4',
                      backgroundColor: hasReadLeaveNoTrace ? '#007A3D15' : '#F9FAFB',
                      opacity: hasReadLeaveNoTrace ? 1 : 0.5
                    }}
                  >
                    <Article 
                      size={24}
                      weight="duotone" 
                      className={hasReadLeaveNoTrace ? 'text-foreground' : 'text-muted-foreground'}
                    />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Steward</p>
                </TooltipContent>
              </Tooltip>
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <User size={28} className="text-primary" />
              </div>
              <h2 className="text-lg font-bold mb-1">{user?.name || 'Nature Explorer'}</h2>
              <p className="text-muted-foreground mb-2 text-sm">{user?.email || 'explorer@example.com'}</p>
              <p className="text-xs text-muted-foreground">
                Exploring since {new Date(user?.joinDate || '2024-01-01').toLocaleDateString('en-US', { 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-2 h-8"
                onClick={() => setIsEditing(!isEditing)}
              >
                <PencilSimple size={14} className="mr-1" />
                Edit Profile
              </Button>
            </CardContent>
          </Card>

          {/* About Me Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">About Me</CardTitle>
            </CardHeader>
            <CardContent>
              {!isEditing ? (
                <div>
                  {user?.bio ? (
                    <p className="text-sm text-foreground leading-relaxed">{user.bio}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      Tell others about yourself! Click "Edit Profile" to add your bio.
                    </p>
                  )}
                </div>
              ) : (
                <div>
                  <Label htmlFor="bio" className="text-sm font-medium">Bio</Label>
                  <Textarea
                    id="bio"
                    placeholder="Tell others about yourself, your outdoor interests, or what you love about exploring Florida..."
                    value={user?.bio || ''}
                    onChange={(e) => setUser(prev => ({ ...prev, bio: e.target.value }))}
                    className="mt-2 min-h-[80px] resize-none"
                    maxLength={200}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {(user?.bio || '').length}/200 characters
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {!isEditing && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Safety Contact</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  {safetyContact?.name && (safetyContact?.email || safetyContact?.phone) ? (
                    <div className="space-y-2">
                      <div>
                        <p className="text-sm font-medium text-foreground">{safetyContact.name}</p>
                        {safetyContact.email && (
                          <p className="text-sm text-muted-foreground">{safetyContact.email}</p>
                        )}
                        {safetyContact.phone && (
                          <p className="text-sm text-muted-foreground">{safetyContact.phone}</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      Add a safety contact for emergency situations. Click "Edit Profile" to add this information.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Edit Profile Form */}
          {isEditing && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Edit Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      placeholder="Enter your first name"
                      value={user?.firstName || ''}
                      onChange={(e) => setUser(prev => ({ ...prev, firstName: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      placeholder="Enter your last name"
                      value={user?.lastName || ''}
                      onChange={(e) => setUser(prev => ({ ...prev, lastName: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="name">Display Name</Label>
                    <Input
                      id="name"
                      value={user?.name || ''}
                      onChange={(e) => setUser(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-bio">About Me</Label>
                    <Textarea
                      id="edit-bio"
                      placeholder="Tell others about yourself, your outdoor interests, or what you love about exploring Florida..."
                      value={user?.bio || ''}
                      onChange={(e) => setUser(prev => ({ ...prev, bio: e.target.value }))}
                      className="mt-2 min-h-[80px] resize-none"
                      maxLength={200}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {(user?.bio || '').length}/200 characters
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="edit-safety-name">Safety Contact Name</Label>
                    <Input
                      id="edit-safety-name"
                      placeholder="Emergency contact full name"
                      value={safetyContact?.name || ''}
                      onChange={(e) => setSafetyContact(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-safety-email">Safety Contact Email</Label>
                    <Input
                      id="edit-safety-email"
                      type="email"
                      placeholder="Emergency contact email address"
                      value={safetyContact?.email || ''}
                      onChange={(e) => setSafetyContact(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-safety-phone">Safety Contact Phone</Label>
                    <Input
                      id="edit-safety-phone"
                      type="tel"
                      placeholder="Emergency contact phone number"
                      value={safetyContact?.phone || ''}
                      onChange={(e) => setSafetyContact(prev => ({ ...prev, phone: e.target.value }))}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => setIsEditing(false)}>Save Changes</Button>
                    <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Security Settings - visible in edit mode */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Shield size={16} />
                    Security
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={user?.email || ''}
                      onChange={(e) => setUser(prev => ({ ...prev, email: e.target.value }))}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <div className="relative mt-2">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={userPassword || ''}
                        onChange={(e) => setUserPassword(e.target.value)}
                        className="pr-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeSlash size={16} className="text-muted-foreground" />
                        ) : (
                          <Eye size={16} className="text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      This password will be used for authentication along with your email address.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="settings" className="space-y-3">
          {/* Outdoor Preferences */}
          <Card id="outdoor-preferences-section">
            <CardHeader>
              <CardTitle className="text-base">Outdoor Preferences</CardTitle>
              <p className="text-sm text-muted-foreground italic mt-1">Adjusts the For You recommendations on the Home screen.</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label>Preferred Activities</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {['hiking', 'paddling', 'birding', 'photography', 'camping', 'swimming'].map((activity) => (
                    <Badge
                      key={activity}
                      variant={preferences.activities.includes(activity) ? "default" : "outline"}
                      className="cursor-pointer capitalize"
                      onClick={() => {
                        const newActivities = preferences.activities.includes(activity)
                          ? preferences.activities.filter(a => a !== activity)
                          : [...preferences.activities, activity]
                        updatePreference('activities', newActivities)
                      }}
                    >
                      {activity}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="accessibility">Accessibility Needs</Label>
                <Switch
                  id="accessibility"
                  checked={preferences.accessibility}
                  onCheckedChange={(checked) => updatePreference('accessibility', checked)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pets">Number of Pets</Label>
                  <Input
                    id="pets"
                    type="number"
                    min="0"
                    value={preferences.pets}
                    onChange={(e) => updatePreference('pets', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="kids">Number of Kids</Label>
                  <Input
                    id="kids"
                    type="number"
                    min="0"
                    value={preferences.kids}
                    onChange={(e) => updatePreference('kids', parseInt(e.target.value))}
                  />
                </div>
              </div>

              <div className="border-t pt-3 mt-3">
                <div className="flex items-center justify-between mb-3">
                  <Label htmlFor="travelEnabled">Travel</Label>
                  <Switch
                    id="travelEnabled"
                    checked={preferences.travelEnabled}
                    onCheckedChange={(checked) => updatePreference('travelEnabled', checked)}
                  />
                </div>

                <div className={`space-y-3 ${!preferences.travelEnabled ? 'opacity-40 pointer-events-none' : ''}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Label 
                        className={preferences.distanceMode === 'distance' ? 'font-semibold' : 'text-muted-foreground'}
                      >
                        Max Distance
                      </Label>
                      <Switch
                        checked={preferences.distanceMode === 'time'}
                        onCheckedChange={(checked) => updatePreference('distanceMode', checked ? 'time' : 'distance')}
                        disabled={!preferences.travelEnabled}
                      />
                      <Label 
                        className={preferences.distanceMode === 'time' ? 'font-semibold' : 'text-muted-foreground'}
                      >
                        Max Drive Time
                      </Label>
                    </div>
                  </div>

                  {preferences.distanceMode === 'distance' ? (
                    <div>
                      <Label htmlFor="distance" className="text-xs text-muted-foreground">Distance in miles</Label>
                      <Input
                        id="distance"
                        type="number"
                        min="1"
                        max="500"
                        value={preferences.distance}
                        onChange={(e) => updatePreference('distance', parseInt(e.target.value) || 1)}
                        className="mt-1"
                        disabled={!preferences.travelEnabled}
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="driveTimeHours" className="text-xs text-muted-foreground">Hours</Label>
                        <Input
                          id="driveTimeHours"
                          type="number"
                          min="0"
                          max="12"
                          value={preferences.driveTimeHours}
                          onChange={(e) => updatePreference('driveTimeHours', parseInt(e.target.value) || 0)}
                          className="mt-1"
                          disabled={!preferences.travelEnabled}
                        />
                      </div>
                      <div>
                        <Label htmlFor="driveTimeMinutes" className="text-xs text-muted-foreground">Minutes</Label>
                        <Input
                          id="driveTimeMinutes"
                          type="number"
                          min="0"
                          max="59"
                          value={preferences.driveTimeMinutes}
                          onChange={(e) => updatePreference('driveTimeMinutes', parseInt(e.target.value) || 0)}
                          className="mt-1"
                          disabled={!preferences.travelEnabled}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          {/* User Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Settings size={16} />
                User Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="defaultMapsApp">Default Maps App</Label>
                <Select 
                  value={userSettings.defaultMapsApp} 
                  onValueChange={(value) => updateUserSettings('defaultMapsApp', value)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select your preferred maps app" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="None">None</SelectItem>
                    <SelectItem value="Apple Maps">Apple Maps</SelectItem>
                    <SelectItem value="Google Maps">Google Maps</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Privacy Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Shield size={16} />
                Privacy Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Profile Visibility</Label>
                  <p className="text-sm text-muted-foreground">Allow others to see your profile</p>
                </div>
                <Switch
                  checked={privacy.profileVisible}
                  onCheckedChange={(checked) => updatePrivacy('profileVisible', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Show Accomplishments</Label>
                  <p className="text-sm text-muted-foreground">Display your badges and activities</p>
                </div>
                <Switch
                  checked={privacy.showAccomplishments}
                  onCheckedChange={(checked) => updatePrivacy('showAccomplishments', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Allow Follows</Label>
                  <p className="text-sm text-muted-foreground">Let others follow your activities</p>
                </div>
                <Switch
                  checked={privacy.allowFollows}
                  onCheckedChange={(checked) => updatePrivacy('allowFollows', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Share Location</Label>
                  <p className="text-sm text-muted-foreground">Share location for better recommendations</p>
                </div>
                <Switch
                  checked={privacy.shareLocation}
                  onCheckedChange={(checked) => updatePrivacy('shareLocation', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Bell size={16} />
                Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive notifications on your device</p>
                </div>
                <Switch
                  checked={notifications.pushEnabled}
                  onCheckedChange={(checked) => updateNotifications('pushEnabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Weather Alerts</Label>
                  <p className="text-sm text-muted-foreground">Get notified about weather conditions</p>
                </div>
                <Switch
                  checked={notifications.weatherAlerts}
                  onCheckedChange={(checked) => updateNotifications('weatherAlerts', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>New Places</Label>
                  <p className="text-sm text-muted-foreground">Alerts about new places in your area</p>
                </div>
                <Switch
                  checked={notifications.newPlaces}
                  onCheckedChange={(checked) => updateNotifications('newPlaces', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Social Updates</Label>
                  <p className="text-sm text-muted-foreground">Activities from people you follow</p>
                </div>
                <Switch
                  checked={notifications.socialUpdates}
                  onCheckedChange={(checked) => updateNotifications('socialUpdates', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Data Export */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Download size={16} />
                Data Export
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Download your profile and activity data
              </p>
              <Button variant="outline">
                <Download size={16} className="mr-2" />
                Export Data
              </Button>
            </CardContent>
          </Card>

          {/* KV Analytics - Developer Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Settings size={16} />
                Developer Tools
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Monitor KV operations and performance metrics
              </p>
              <Button 
                variant="outline" 
                onClick={() => {
                  document.dispatchEvent(new CustomEvent('navigate-to-kv-analytics'))
                }}
              >
                <Settings size={16} className="mr-2" />
                View KV Analytics
              </Button>
            </CardContent>
          </Card>

          {/* Sign Out */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <SignOut size={16} />
                Account Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Sign out of your account
              </p>
              <Button 
                variant="destructive" 
                onClick={onSignOut}
              >
                <SignOut size={16} className="mr-2" />
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}