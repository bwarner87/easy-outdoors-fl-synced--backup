import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { 
  ArrowLeft,
  MapPin,
  Clock,
  Accessibility,
  Trees,
  Users,
  Waves,
  Camera,
  Dog,
  Car
} from '@phosphor-icons/react'

interface FiltersScreenProps {
  onBack: () => void
  onApplyFilters: (filters: FilterOptions) => void
  currentFilters?: FilterOptions
}

export interface FilterOptions {
  distance: string
  activities: string[]
  features: string[]
  accessibility: string[]
  other: {
    petFriendly: boolean
    freeEntry: boolean
    wheelchairAccessible: boolean
    familyFriendly: boolean
  }
}

const defaultFilters: FilterOptions = {
  distance: 'any',
  activities: [],
  features: [],
  accessibility: [],
  other: {
    petFriendly: false,
    freeEntry: false,
    wheelchairAccessible: false,
    familyFriendly: false
  }
}

export default function FiltersScreen({ 
  onBack, 
  onApplyFilters, 
  currentFilters = defaultFilters 
}: FiltersScreenProps) {
  const [filters, setFilters] = useState<FilterOptions>(currentFilters)

  const distanceOptions = [
    { id: 'any', label: 'Any Distance' },
    { id: '5', label: 'Within 5 miles' },
    { id: '10', label: 'Within 10 miles' },
    { id: '25', label: 'Within 25 miles' },
    { id: '50', label: 'Within 50 miles' }
  ]

  const activityOptions = [
    { id: 'hiking', label: 'Hiking', icon: Trees },
    { id: 'swimming', label: 'Swimming', icon: Waves },
    { id: 'photography', label: 'Photography', icon: Camera },
    { id: 'birdwatching', label: 'Bird Watching', icon: Trees },
    { id: 'fishing', label: 'Fishing', icon: Waves },
    { id: 'camping', label: 'Camping', icon: Trees },
    { id: 'kayaking', label: 'Kayaking', icon: Waves },
    { id: 'biking', label: 'Biking', icon: Trees }
  ]

  const featureOptions = [
    { id: 'restrooms', label: 'Restrooms', icon: MapPin },
    { id: 'parking', label: 'Parking', icon: Car },
    { id: 'picnic', label: 'Picnic Areas', icon: Trees },
    { id: 'playground', label: 'Playground', icon: Users },
    { id: 'trails', label: 'Marked Trails', icon: Trees },
    { id: 'visitor-center', label: 'Visitor Center', icon: MapPin },
    { id: 'gift-shop', label: 'Gift Shop', icon: MapPin },
    { id: 'food', label: 'Food Available', icon: MapPin }
  ]

  const accessibilityOptions = [
    { id: 'wheelchair', label: 'Wheelchair Accessible', icon: Accessibility },
    { id: 'paved-paths', label: 'Paved Paths', icon: Accessibility },
    { id: 'accessible-restrooms', label: 'Accessible Restrooms', icon: Accessibility },
    { id: 'accessible-parking', label: 'Accessible Parking', icon: Accessibility }
  ]

  const handleDistanceChange = (distance: string) => {
    setFilters(prev => ({ ...prev, distance }))
  }

  const handleActivityToggle = (activityId: string) => {
    setFilters(prev => ({
      ...prev,
      activities: prev.activities.includes(activityId)
        ? prev.activities.filter(id => id !== activityId)
        : [...prev.activities, activityId]
    }))
  }

  const handleFeatureToggle = (featureId: string) => {
    setFilters(prev => ({
      ...prev,
      features: prev.features.includes(featureId)
        ? prev.features.filter(id => id !== featureId)
        : [...prev.features, featureId]
    }))
  }

  const handleAccessibilityToggle = (accessibilityId: string) => {
    setFilters(prev => ({
      ...prev,
      accessibility: prev.accessibility.includes(accessibilityId)
        ? prev.accessibility.filter(id => id !== accessibilityId)
        : [...prev.accessibility, accessibilityId]
    }))
  }

  const handleOtherToggle = (key: keyof FilterOptions['other']) => {
    setFilters(prev => ({
      ...prev,
      other: {
        ...prev.other,
        [key]: !prev.other[key]
      }
    }))
  }

  const handleClearAll = () => {
    setFilters(defaultFilters)
  }

  const handleApply = () => {
    onApplyFilters(filters)
    onBack()
  }

  const hasActiveFilters = () => {
    return filters.distance !== 'any' ||
           filters.activities.length > 0 ||
           filters.features.length > 0 ||
           filters.accessibility.length > 0 ||
           Object.values(filters.other).some(value => value)
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="bg-background/95 backdrop-blur-sm border-b border-border p-4 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="h-8 w-8"
        >
          <ArrowLeft size={18} />
        </Button>
        <h1 className="text-lg font-semibold">Filters</h1>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-4 space-y-6">
          {/* Distance */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin size={18} />
                Distance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {distanceOptions.map((option) => (
                <div key={option.id} className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id={`distance-${option.id}`}
                    name="distance"
                    value={option.id}
                    checked={filters.distance === option.id}
                    onChange={() => handleDistanceChange(option.id)}
                    className="w-4 h-4 text-primary"
                  />
                  <Label htmlFor={`distance-${option.id}`} className="text-sm font-normal cursor-pointer">
                    {option.label}
                  </Label>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Activities */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Trees size={18} />
                Activities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {activityOptions.map((activity) => {
                  const IconComponent = activity.icon
                  const isSelected = filters.activities.includes(activity.id)
                  return (
                    <Button
                      key={activity.id}
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleActivityToggle(activity.id)}
                      className="h-auto p-3 flex flex-col items-center gap-2"
                    >
                      <IconComponent size={18} />
                      <span className="text-xs">{activity.label}</span>
                    </Button>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Features */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin size={18} />
                Features
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {featureOptions.map((feature) => {
                  const IconComponent = feature.icon
                  const isSelected = filters.features.includes(feature.id)
                  return (
                    <Button
                      key={feature.id}
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleFeatureToggle(feature.id)}
                      className="h-auto p-3 flex flex-col items-center gap-2"
                    >
                      <IconComponent size={18} />
                      <span className="text-xs">{feature.label}</span>
                    </Button>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Accessibility */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Accessibility size={18} />
                Accessibility
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {accessibilityOptions.map((option) => {
                  const IconComponent = option.icon
                  const isSelected = filters.accessibility.includes(option.id)
                  return (
                    <div key={option.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <IconComponent size={18} className="text-muted-foreground" />
                        <Label htmlFor={`accessibility-${option.id}`} className="text-sm font-normal">
                          {option.label}
                        </Label>
                      </div>
                      <Switch
                        id={`accessibility-${option.id}`}
                        checked={isSelected}
                        onCheckedChange={() => handleAccessibilityToggle(option.id)}
                      />
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Other Options */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Other Options</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Dog size={18} className="text-muted-foreground" />
                    <Label htmlFor="pet-friendly" className="text-sm font-normal">
                      Pet Friendly
                    </Label>
                  </div>
                  <Switch
                    id="pet-friendly"
                    checked={filters.other.petFriendly}
                    onCheckedChange={() => handleOtherToggle('petFriendly')}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <MapPin size={18} className="text-muted-foreground" />
                    <Label htmlFor="free-entry" className="text-sm font-normal">
                      Free Entry
                    </Label>
                  </div>
                  <Switch
                    id="free-entry"
                    checked={filters.other.freeEntry}
                    onCheckedChange={() => handleOtherToggle('freeEntry')}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Accessibility size={18} className="text-muted-foreground" />
                    <Label htmlFor="wheelchair-accessible" className="text-sm font-normal">
                      Wheelchair Accessible
                    </Label>
                  </div>
                  <Switch
                    id="wheelchair-accessible"
                    checked={filters.other.wheelchairAccessible}
                    onCheckedChange={() => handleOtherToggle('wheelchairAccessible')}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Users size={18} className="text-muted-foreground" />
                    <Label htmlFor="family-friendly" className="text-sm font-normal">
                      Family Friendly
                    </Label>
                  </div>
                  <Switch
                    id="family-friendly"
                    checked={filters.other.familyFriendly}
                    onCheckedChange={() => handleOtherToggle('familyFriendly')}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="border-t border-border p-4 bg-background">
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={handleClearAll}
            disabled={!hasActiveFilters()}
            className="flex-1"
          >
            Clear All
          </Button>
          <Button 
            onClick={handleApply}
            className="flex-1"
          >
            Apply Filters
            {hasActiveFilters() && (
              <Badge variant="secondary" className="ml-2 bg-primary-foreground text-primary">
                {filters.activities.length + filters.features.length + filters.accessibility.length + 
                 Object.values(filters.other).filter(Boolean).length +
                 (filters.distance !== 'any' ? 1 : 0)}
              </Badge>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}