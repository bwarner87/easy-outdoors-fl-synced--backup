import { useState } from 'react'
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
  User, 
  Settings, 
  Heart, 
  Bell,
  Shield,
  Download,
  PencilSimple,
  MapPin,
  Star,
  Flag,
  Eye,
  EyeSlash,
  SignOut
} from '@phosphor-icons/react'
import { getDesignationNames, getPlaceById, getPOIById, getTaxonomyById, type Place, type POI } from '@/lib/data'
import { useFavorites } from '@/hooks/useFavorites'

interface ProfileScreenProps {
  onPlaceSelect?: (place: Place) => void
  onPOISelect?: (poi: POI) => void
  onSignOut?: () => void
}

export default function ProfileScreen({ onPlaceSelect, onPOISelect, onSignOut }: ProfileScreenProps) {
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

  const [safetyContact, setSafetyContact] = useKV('safetyContact', {
    name: '',
    email: '',
    phone: ''
  })

  const [preferences, setPreferences] = useKV('userPreferences', {
    activities: ['hiking', 'photography', 'birding'],
    distance: 25,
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

  const { favoritePlaces, favoritePOIs } = useFavorites()
  
  // Get saved/discovered data from KV store
  const [savedPlaces] = useKV<string[]>('savedPlaces', [])
  const [savedPOIs] = useKV<string[]>('savedPOIs', [])
  const [discoveredPlaces] = useKV<string[]>('discoveredPlaces', [])
  const [discoveredPOIs] = useKV<string[]>('discoveredPOIs', [])
  
  // Get actual Place and POI objects from IDs
  const favoritePlacesObjects = favoritePlaces.map(id => getPlaceById(id)).filter(Boolean)
  const favoritePOIsObjects = favoritePOIs.map(id => getPOIById(id)).filter(Boolean)
  const savedPlacesObjects = savedPlaces.map(id => getPlaceById(id)).filter(Boolean)
  const savedPOIsObjects = savedPOIs.map(id => getPOIById(id)).filter(Boolean)
  const discoveredPlacesObjects = discoveredPlaces.map(id => getPlaceById(id)).filter(Boolean)
  const discoveredPOIsObjects = discoveredPOIs.map(id => getPOIById(id)).filter(Boolean)

  const [activeTab, setActiveTab] = useKV('profileActiveTab', 'profile')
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

  const updateUserSettings = (key: string, value: string) => {
    setUserSettings(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="p-2">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5 mb-2">
          <TabsTrigger value="profile" className="text-xs">Profile</TabsTrigger>
          <TabsTrigger value="favorites" className="text-xs">Favorites</TabsTrigger>
          <TabsTrigger value="saved" className="text-xs">Saved</TabsTrigger>
          <TabsTrigger value="discovered" className="text-xs">Discovered</TabsTrigger>
          <TabsTrigger value="settings" className="text-xs">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-2">
          {/* Profile Header */}
          <Card>
            <CardContent className="p-4 text-center">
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
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={user?.email || ''}
                    onChange={(e) => setUser(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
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
                  <p className="text-xs text-muted-foreground mt-1">
                    This password will be used for authentication along with your email address.
                  </p>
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
              <CardTitle className="text-base">
                Activity Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-lg font-bold text-red-500">{favoritePlacesObjects.length + favoritePOIsObjects.length}</p>
                  <p className="text-sm text-muted-foreground">Favorites</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-[#0D3F5F]">{savedPlacesObjects.length + savedPOIsObjects.length}</p>
                  <p className="text-sm text-muted-foreground">Saved</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-[#036939]">{discoveredPlacesObjects.length + discoveredPOIsObjects.length}</p>
                  <p className="text-sm text-muted-foreground">Discovered</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-primary">12</p>
                  <p className="text-sm text-muted-foreground">Visited</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="favorites" className="space-y-2">
          {/* Favorite Places */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Heart size={16} className="text-red-500" />
                Favorite Places & POIs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {favoritePlacesObjects.map((place) => (
                <div 
                  key={place.id} 
                  className="flex items-center justify-between p-2 rounded border cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onPlaceSelect?.(place)}
                >
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-muted-foreground" />
                    <span className="text-sm">{place.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs capitalize">
                    {place.designations && place.designations.length > 0 
                      ? getDesignationNames(place.designations).join(', ')
                      : 'Unknown'
                    }
                  </Badge>
                </div>
              ))}
              {favoritePOIsObjects.map((poi) => (
                <div 
                  key={poi.id} 
                  className="flex items-center justify-between p-2 rounded border cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onPOISelect?.(poi)}
                >
                  <div className="flex items-center gap-2">
                    <Star size={16} className="text-muted-foreground" />
                    <span className="text-sm">{poi.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {poi.taxonomies && poi.taxonomies.length > 0 
                      ? poi.taxonomies.map(id => getTaxonomyById(id)?.name).filter(Boolean).join(', ')
                      : 'POI'
                    }
                  </Badge>
                </div>
              ))}
              {favoritePlacesObjects.length === 0 && favoritePOIsObjects.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No favorites yet. Start exploring and save your favorite places!
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="saved" className="space-y-2">
          {/* Saved Places */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Flag size={16} className="text-[#0D3F5F]" weight="fill" />
                Saved Places & POIs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {savedPlacesObjects.map((place) => (
                <div 
                  key={place.id} 
                  className="flex items-center justify-between p-2 rounded border cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onPlaceSelect?.(place)}
                >
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-muted-foreground" />
                    <span className="text-sm">{place.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs capitalize">
                    {place.designations && place.designations.length > 0 
                      ? getDesignationNames(place.designations).join(', ')
                      : 'Unknown'
                    }
                  </Badge>
                </div>
              ))}
              {savedPOIsObjects.map((poi) => (
                <div 
                  key={poi.id} 
                  className="flex items-center justify-between p-2 rounded border cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onPOISelect?.(poi)}
                >
                  <div className="flex items-center gap-2">
                    <Star size={16} className="text-muted-foreground" />
                    <span className="text-sm">{poi.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {poi.taxonomies && poi.taxonomies.length > 0 
                      ? poi.taxonomies.map(id => getTaxonomyById(id)?.name).filter(Boolean).join(', ')
                      : 'POI'
                    }
                  </Badge>
                </div>
              ))}
              {savedPlacesObjects.length === 0 && savedPOIsObjects.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No saved places yet. Save places to find them easily later!
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="discovered" className="space-y-2">
          {/* Discovered Places */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Flag size={16} className="text-[#036939]" weight="fill" />
                Discovered Places & POIs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {discoveredPlacesObjects.map((place) => (
                <div 
                  key={place.id} 
                  className="flex items-center justify-between p-2 rounded border cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onPlaceSelect?.(place)}
                >
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-muted-foreground" />
                    <span className="text-sm">{place.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs capitalize">
                    {place.designations && place.designations.length > 0 
                      ? getDesignationNames(place.designations).join(', ')
                      : 'Unknown'
                    }
                  </Badge>
                </div>
              ))}
              {discoveredPOIsObjects.map((poi) => (
                <div 
                  key={poi.id} 
                  className="flex items-center justify-between p-2 rounded border cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onPOISelect?.(poi)}
                >
                  <div className="flex items-center gap-2">
                    <Star size={16} className="text-muted-foreground" />
                    <span className="text-sm">{poi.name}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {poi.taxonomies && poi.taxonomies.length > 0 
                      ? poi.taxonomies.map(id => getTaxonomyById(id)?.name).filter(Boolean).join(', ')
                      : 'POI'
                    }
                  </Badge>
                </div>
              ))}
              {discoveredPlacesObjects.length === 0 && discoveredPOIsObjects.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No discovered places yet. Mark places as discovered when you visit them!
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-3">
          {/* Security Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Shield size={16} />
                Security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="settings-email">Email Address</Label>
                <Input
                  id="settings-email"
                  type="email"
                  value={user?.email || ''}
                  onChange={(e) => setUser(prev => ({ ...prev, email: e.target.value }))}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="settings-password">Password</Label>
                <div className="relative mt-2">
                  <Input
                    id="settings-password"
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

          {/* Activity Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Activity Preferences</CardTitle>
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

              <div>
                <Label htmlFor="distance">Max Distance (miles)</Label>
                <Input
                  id="distance"
                  type="number"
                  value={preferences.distance}
                  onChange={(e) => updatePreference('distance', parseInt(e.target.value))}
                />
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

        <TabsContent value="preferences" className="space-y-3">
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