import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { 
  User, 
  Settings, 
  Heart, 
  Bell,
  Shield,
  Download,
  Edit,
  MapPin,
  Star
} from '@phosphor-icons/react'

export default function ProfileScreen() {
  const [user, setUser] = useKV('currentUser', {
    name: 'Nature Explorer',
    email: 'explorer@example.com',
    avatar: null,
    joinDate: '2024-01-01'
  })

  const [preferences, setPreferences] = useKV('userPreferences', {
    activities: ['hiking', 'photography', 'birding'],
    distance: 25,
    difficulty: 'easy',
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

  const [favorites] = useKV('favoriteePlaces', [
    { id: '1', name: 'Ichetucknee Springs State Park', type: 'spring' },
    { id: '2', name: 'Paynes Prairie Preserve', type: 'preserve' },
    { id: '3', name: 'Devil\'s Den', type: 'cave' }
  ])

  const [activeTab, setActiveTab] = useState('profile')
  const [isEditing, setIsEditing] = useState(false)

  const updatePreference = (key: string, value: any) => {
    setPreferences(prev => ({ ...prev, [key]: value }))
  }

  const updatePrivacy = (key: string, value: boolean) => {
    setPrivacy(prev => ({ ...prev, [key]: value }))
  }

  const updateNotifications = (key: string, value: boolean) => {
    setNotifications(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="p-4">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 mb-4">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          {/* Profile Header */}
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <User size={32} className="text-primary" />
              </div>
              <h2 className="text-xl font-bold mb-1">{user.name}</h2>
              <p className="text-muted-foreground mb-3">{user.email}</p>
              <p className="text-sm text-muted-foreground">
                Exploring since {new Date(user.joinDate).toLocaleDateString('en-US', { 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-3"
                onClick={() => setIsEditing(!isEditing)}
              >
                <Edit size={16} className="mr-2" />
                Edit Profile
              </Button>
            </CardContent>
          </Card>

          {/* Edit Profile Form */}
          {isEditing && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Edit Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Display Name</Label>
                  <Input
                    id="name"
                    value={user.name}
                    onChange={(e) => setUser(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={user.email}
                    onChange={(e) => setUser(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => setIsEditing(false)}>Save Changes</Button>
                  <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Your Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-primary">12</p>
                  <p className="text-sm text-muted-foreground">Places Visited</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-accent">3</p>
                  <p className="text-sm text-muted-foreground">Badges Earned</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-secondary">170</p>
                  <p className="text-sm text-muted-foreground">Points</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Favorite Places */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Heart size={16} className="text-red-500" />
                Favorite Places
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {favorites.map((place) => (
                <div key={place.id} className="flex items-center justify-between p-2 rounded border">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-muted-foreground" />
                    <span className="text-sm">{place.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs capitalize">
                    {place.type}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-4">
          {/* Activity Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Activity Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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

              <div>
                <Label htmlFor="distance">Max Distance (miles)</Label>
                <Input
                  id="distance"
                  type="number"
                  value={preferences.distance}
                  onChange={(e) => updatePreference('distance', parseInt(e.target.value))}
                />
              </div>

              <div>
                <Label htmlFor="difficulty">Preferred Difficulty</Label>
                <div className="flex gap-2 mt-2">
                  {['easy', 'moderate', 'difficult'].map((level) => (
                    <Badge
                      key={level}
                      variant={preferences.difficulty === level ? "default" : "outline"}
                      className="cursor-pointer capitalize"
                      onClick={() => updatePreference('difficulty', level)}
                    >
                      {level}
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
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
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
        </TabsContent>
      </Tabs>
    </div>
  )
}