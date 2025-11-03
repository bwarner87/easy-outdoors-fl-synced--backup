import { useState, useEffect, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { 
  ArrowLeft,
  MapPin,
  Clock,
  Accessibility,
  Wheelchair,
  Trees,
  Users,
  Waves,
  Camera,
  Dog,
  Car,
  Heart,
  Tag,
  Binoculars,
  Star,
  Flag,
  CurrencyCircleDollar
} from '@phosphor-icons/react'
import { sampleDesignations, sampleTaxonomies } from '@/lib/data'

interface FiltersScreenProps {
  onBack: () => void
  onApplyFilters: (filters: FilterOptions) => void
  currentFilters?: FilterOptions
  targetSection?: string
}

export interface FilterOptions {
  activities: string[]
  amenities: string[]
  designations: string[]
  poiTypes: string[]
  rating: number | null // Minimum rating filter (0-5 stars, supports decimals like 4.8)
  accessibility: string[]
  travel: {
    enabled: boolean
    distanceMode: 'distance' | 'time'
    distance: number
    driveTimeHours: number
    driveTimeMinutes: number
  }
  other: {
    petFriendly: boolean
    freeEntry: boolean
    familyFriendly: boolean
    favorites: boolean
    undiscovered: boolean
    discovered: boolean
    saved: boolean
    savedAndDiscovered: boolean
  }
}

const defaultFilters: FilterOptions = {
  activities: [],
  amenities: [],
  designations: [],
  poiTypes: [],
  rating: null,
  accessibility: [],
  travel: {
    enabled: false,
    distanceMode: 'distance',
    distance: 25,
    driveTimeHours: 0,
    driveTimeMinutes: 30
  },
  other: {
    petFriendly: false,
    freeEntry: false,
    familyFriendly: false,
    favorites: false,
    undiscovered: false,
    discovered: false,
    saved: false,
    savedAndDiscovered: false
  }
}

export default function FiltersScreen({ 
  onBack, 
  onApplyFilters, 
  currentFilters = defaultFilters,
  targetSection 
}: FiltersScreenProps) {
  const [filters, setFilters] = useState<FilterOptions>(currentFilters)
  const [preferences] = useKV('userPreferences', {
    travelEnabled: false,
    distanceMode: 'distance' as 'distance' | 'time',
    distance: 25,
    driveTimeHours: 0,
    driveTimeMinutes: 30
  })
  
  const poiTypesRef = useRef<HTMLDivElement>(null)
  const designationsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setFilters(prev => ({
      ...prev,
      travel: {
        enabled: preferences.travelEnabled,
        distanceMode: preferences.distanceMode,
        distance: preferences.distance,
        driveTimeHours: preferences.driveTimeHours,
        driveTimeMinutes: preferences.driveTimeMinutes
      }
    }))
  }, [preferences])

  useEffect(() => {
    if (targetSection) {
      setTimeout(() => {
        let targetRef: React.RefObject<HTMLDivElement> | null = null
        
        if (targetSection === 'poi-types') {
          targetRef = poiTypesRef
        } else if (targetSection === 'designations') {
          targetRef = designationsRef
        }
        
        if (targetRef?.current) {
          targetRef.current.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
          })
        }
      }, 100)
    }
  }, [targetSection])

  // Activity options sorted alphabetically
  const activityOptions = [
    { id: 'biking', label: 'Biking', icon: Trees },
    { id: 'birdwatching', label: 'Bird Watching', icon: Trees },
    { id: 'camping', label: 'Camping', icon: Trees },
    { id: 'fishing', label: 'Fishing', icon: Waves },
    { id: 'hiking', label: 'Hiking', icon: Trees },
    { id: 'kayaking', label: 'Kayaking', icon: Waves },
    { id: 'photography', label: 'Photography', icon: Camera },
    { id: 'swimming', label: 'Swimming', icon: Waves }
  ].sort((a, b) => a.label.localeCompare(b.label))

  // Amenity options (formerly features) sorted alphabetically
  const amenityOptions = [
    { id: 'food', label: 'Food Available', icon: MapPin },
    { id: 'gift-shop', label: 'Gift Shop', icon: MapPin },
    { id: 'trails', label: 'Marked Trails', icon: Trees },
    { id: 'parking', label: 'Parking', icon: Car },
    { id: 'picnic', label: 'Picnic Areas', icon: Trees },
    { id: 'playground', label: 'Playground', icon: Users },
    { id: 'restrooms', label: 'Restrooms', icon: MapPin },
    { id: 'visitor-center', label: 'Visitor Center', icon: MapPin }
  ].sort((a, b) => a.label.localeCompare(b.label))

  // Designation options sorted alphabetically
  const designationOptions = sampleDesignations
    .map(designation => ({
      id: designation.id,
      label: designation.name,
      icon: Tag
    }))
    .sort((a, b) => a.label.localeCompare(b.label))

  // POI type options sorted alphabetically
  const poiTypeOptions = sampleTaxonomies
    .map(taxonomy => ({
      id: taxonomy.id,
      label: taxonomy.name,
      icon: Binoculars
    }))
    .sort((a, b) => a.label.localeCompare(b.label))

  const accessibilityOptions = [
    { id: 'wheelchair', label: 'Wheelchair Accessible', icon: Accessibility },
    { id: 'paved-paths', label: 'Paved Paths', icon: Accessibility },
    { id: 'accessible-restrooms', label: 'Accessible Restrooms', icon: Accessibility },
    { id: 'accessible-parking', label: 'Accessible Parking', icon: Accessibility }
  ]

  const handleActivityToggle = (activityId: string) => {
    setFilters(prev => ({
      ...prev,
      activities: prev.activities.includes(activityId)
        ? prev.activities.filter(id => id !== activityId)
        : [...prev.activities, activityId]
    }))
  }

  const handleAmenityToggle = (amenityId: string) => {
    setFilters(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenityId)
        ? prev.amenities.filter(id => id !== amenityId)
        : [...prev.amenities, amenityId]
    }))
  }

  const handleDesignationToggle = (designationId: string) => {
    setFilters(prev => ({
      ...prev,
      designations: prev.designations.includes(designationId)
        ? prev.designations.filter(id => id !== designationId)
        : [...prev.designations, designationId]
    }))
  }

  const handlePOITypeToggle = (poiTypeId: string) => {
    setFilters(prev => ({
      ...prev,
      poiTypes: prev.poiTypes.includes(poiTypeId)
        ? prev.poiTypes.filter(id => id !== poiTypeId)
        : [...prev.poiTypes, poiTypeId]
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

  const handleTravelToggle = (key: keyof FilterOptions['travel'], value: any) => {
    setFilters(prev => ({
      ...prev,
      travel: {
        ...prev.travel,
        [key]: value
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
    return filters.activities.length > 0 ||
           filters.amenities.length > 0 ||
           filters.designations.length > 0 ||
           filters.poiTypes.length > 0 ||
           filters.rating !== null ||
           filters.accessibility.length > 0 ||
           filters.travel.enabled ||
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
          {/* Travel Distance/Time Filter */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Car size={18} />
                Travel
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between mb-3">
                <Label htmlFor="travelEnabled" className="text-sm">Enable Travel Filter</Label>
                <Switch
                  id="travelEnabled"
                  checked={filters.travel.enabled}
                  onCheckedChange={(checked) => handleTravelToggle('enabled', checked)}
                />
              </div>

              <div className={`space-y-3 ${!filters.travel.enabled ? 'opacity-40 pointer-events-none' : ''}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Label 
                      className={filters.travel.distanceMode === 'distance' ? 'font-semibold text-sm' : 'text-muted-foreground text-sm'}
                    >
                      Max Distance
                    </Label>
                    <Switch
                      checked={filters.travel.distanceMode === 'time'}
                      onCheckedChange={(checked) => handleTravelToggle('distanceMode', checked ? 'time' : 'distance')}
                      disabled={!filters.travel.enabled}
                    />
                    <Label 
                      className={filters.travel.distanceMode === 'time' ? 'font-semibold text-sm' : 'text-muted-foreground text-sm'}
                    >
                      Max Drive Time
                    </Label>
                  </div>
                </div>

                {filters.travel.distanceMode === 'distance' ? (
                  <div>
                    <Label htmlFor="distance" className="text-xs text-muted-foreground">Distance in miles</Label>
                    <Input
                      id="distance"
                      type="number"
                      min="1"
                      max="500"
                      value={filters.travel.distance}
                      onChange={(e) => handleTravelToggle('distance', parseInt(e.target.value) || 1)}
                      className="mt-1"
                      disabled={!filters.travel.enabled}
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
                        value={filters.travel.driveTimeHours}
                        onChange={(e) => handleTravelToggle('driveTimeHours', parseInt(e.target.value) || 0)}
                        className="mt-1"
                        disabled={!filters.travel.enabled}
                      />
                    </div>
                    <div>
                      <Label htmlFor="driveTimeMinutes" className="text-xs text-muted-foreground">Minutes</Label>
                      <Input
                        id="driveTimeMinutes"
                        type="number"
                        min="0"
                        max="59"
                        value={filters.travel.driveTimeMinutes}
                        onChange={(e) => handleTravelToggle('driveTimeMinutes', parseInt(e.target.value) || 0)}
                        className="mt-1"
                        disabled={!filters.travel.enabled}
                      />
                    </div>
                  </div>
                )}
              </div>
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
            <CardContent className="h-40">
              <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                <div className="grid grid-cols-2 gap-3 pr-2">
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
              </div>
            </CardContent>
          </Card>

          {/* Amenities (formerly Features) */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin size={18} />
                Amenities
              </CardTitle>
            </CardHeader>
            <CardContent className="h-40">
              <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                <div className="grid grid-cols-2 gap-3 pr-2">
                  {amenityOptions.map((amenity) => {
                    const IconComponent = amenity.icon
                    const isSelected = filters.amenities.includes(amenity.id)
                    return (
                      <Button
                        key={amenity.id}
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleAmenityToggle(amenity.id)}
                        className="h-auto p-3 flex flex-col items-center gap-2"
                      >
                        <IconComponent size={18} />
                        <span className="text-xs">{amenity.label}</span>
                      </Button>
                    )
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Designations */}
          <Card ref={designationsRef}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Tag size={18} />
                Designations
              </CardTitle>
            </CardHeader>
            <CardContent className="h-40">
              <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                <div className="grid grid-cols-2 gap-3 pr-2">
                  {designationOptions.map((designation) => {
                    const IconComponent = designation.icon
                    const isSelected = filters.designations.includes(designation.id)
                    return (
                      <Button
                        key={designation.id}
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleDesignationToggle(designation.id)}
                        className="h-auto p-3 flex flex-col items-center gap-2"
                      >
                        <IconComponent size={18} />
                        <span className="text-xs">{designation.label}</span>
                      </Button>
                    )
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* POI Types */}
          <Card ref={poiTypesRef}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Binoculars size={18} />
                POI / Natural Feature Types
              </CardTitle>
            </CardHeader>
            <CardContent className="h-40">
              <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                <div className="grid grid-cols-2 gap-3 pr-2">
                  {poiTypeOptions.map((poiType) => {
                    const IconComponent = poiType.icon
                    const isSelected = filters.poiTypes.includes(poiType.id)
                    return (
                      <Button
                        key={poiType.id}
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        onClick={() => handlePOITypeToggle(poiType.id)}
                        className="h-auto p-3 flex flex-col items-center gap-2"
                      >
                        <IconComponent size={18} />
                        <span className="text-xs">{poiType.label}</span>
                      </Button>
                    )
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ratings */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Star size={18} />
                Minimum Rating
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <Button
                      key={rating}
                      variant="ghost"
                      size="sm"
                      onClick={() => setFilters(prev => ({ 
                        ...prev, 
                        rating: prev.rating === rating ? null : rating 
                      }))}
                      className="h-8 w-8 p-0"
                    >
                      <Star 
                        size={16} 
                        weight={filters.rating && filters.rating >= rating ? "fill" : "regular"}
                        className={filters.rating && filters.rating >= rating ? "text-yellow-500" : "text-gray-400"}
                      />
                    </Button>
                  ))}
                </div>
                {filters.rating && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setFilters(prev => ({ ...prev, rating: null }))}
                    className="text-xs text-muted-foreground"
                  >
                    Clear
                  </Button>
                )}
              </div>
              {filters.rating && (
                <div className="mt-2">
                  <Badge variant="secondary" className="text-xs">
                    {filters.rating}+ stars minimum
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Accessibility */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Wheelchair size={18} />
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
                      Pets Allowed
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
                    <CurrencyCircleDollar size={18} className="text-muted-foreground" />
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

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Heart 
                      size={18} 
                      weight={filters.other.favorites ? "fill" : "regular"}
                      className={filters.other.favorites ? "text-red-500" : "text-muted-foreground"} 
                    />
                    <Label htmlFor="favorites" className="text-sm font-normal">
                      Favorites
                    </Label>
                  </div>
                  <Switch
                    id="favorites"
                    checked={filters.other.favorites}
                    onCheckedChange={() => handleOtherToggle('favorites')}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Flag 
                      size={18} 
                      weight={filters.other.undiscovered ? "fill" : "regular"}
                      className={filters.other.undiscovered ? "text-gray-500" : "text-muted-foreground"} 
                    />
                    <Label htmlFor="undiscovered" className="text-sm font-normal">
                      Undiscovered
                    </Label>
                  </div>
                  <Switch
                    id="undiscovered"
                    checked={filters.other.undiscovered}
                    onCheckedChange={() => handleOtherToggle('undiscovered')}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Flag 
                      size={18} 
                      weight={filters.other.discovered ? "fill" : "regular"}
                      className={filters.other.discovered ? "text-[#036939]" : "text-muted-foreground"} 
                    />
                    <Label htmlFor="discovered" className="text-sm font-normal">
                      Discovered
                    </Label>
                  </div>
                  <Switch
                    id="discovered"
                    checked={filters.other.discovered}
                    onCheckedChange={() => handleOtherToggle('discovered')}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Flag 
                      size={18} 
                      weight={filters.other.saved ? "fill" : "regular"}
                      className={filters.other.saved ? "text-[#0D3F5F]" : "text-muted-foreground"} 
                    />
                    <Label htmlFor="saved" className="text-sm font-normal">
                      Saved
                    </Label>
                  </div>
                  <Switch
                    id="saved"
                    checked={filters.other.saved}
                    onCheckedChange={() => handleOtherToggle('saved')}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Flag 
                      size={18} 
                      weight={filters.other.savedAndDiscovered ? "fill" : "regular"}
                      className={filters.other.savedAndDiscovered ? "text-[#965716]" : "text-muted-foreground"} 
                    />
                    <Label htmlFor="saved-and-discovered" className="text-sm font-normal">
                      Saved & Discovered
                    </Label>
                  </div>
                  <Switch
                    id="saved-and-discovered"
                    checked={filters.other.savedAndDiscovered}
                    onCheckedChange={() => handleOtherToggle('savedAndDiscovered')}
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
                {filters.activities.length + filters.amenities.length + filters.designations.length + 
                 filters.poiTypes.length + (filters.rating ? 1 : 0) + filters.accessibility.length + 
                 (filters.travel.enabled ? 1 : 0) +
                 Object.values(filters.other).filter(value => value).length}
              </Badge>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}