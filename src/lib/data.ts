// Sample data for Easy Outdoors FL

export interface Taxonomy {
  id: string
  name: string
  description: string
  image?: string
  aliases: string[]
}

export interface Designation {
  id: string
  name: string
  description: string
  image?: string
}

export interface POI {
  id: string
  name: string
  description: string
  lat: number
  lon: number
  image?: string
  rating?: number
  taxonomies: string[]
  placeId: string
  isFavorite?: boolean
  calculatedDistance?: number
}

export interface Location {
  id: string
  name: string
  state: string
  type: 'city' | 'state'
  latitude: number
  longitude: number
}

export interface Place {
  id: string
  name: string
  description: string
  distance?: number
  rating?: number // Made optional to allow no ratings
  activities: string[]
  image?: string
  reason?: string
  isFavorite?: boolean
  lat: number
  lon: number
  amenities: string[]
  hours: string
  fees: string
  regulations: string[]
  calculatedDistance?: number
  pois?: POI[] // POIs within this place
  designations?: string[] // Designation IDs
  website?: string // Official website URL
  // Filter attributes
  allowsPets: boolean
  wheelchairAccessible: boolean
  hasRestrooms: boolean
  hasParking: boolean
  hasPicnicAreas: boolean
  hasTrails: boolean
  petFriendly: boolean
  freeEntry: boolean
  familyFriendly: boolean
}

export const samplePlaces: Place[] = [
  {
    id: '1',
    name: 'Ichetucknee Springs State Park',
    description: 'Crystal clear spring with tubing and swimming opportunities in pristine natural setting.',
    distance: 12,
    rating: 4.8,
    activities: ['swimming', 'tubing', 'photography', 'hiking'],
    lat: 29.9833,
    lon: -82.7667,
    amenities: ['restrooms', 'parking', 'picnic areas', 'rentals', 'paved paths', 'accessible restrooms', 'accessible parking'],
    hours: '8:00 AM - 8:00 PM',
    fees: '$6 per vehicle',
    regulations: ['No glass containers', 'No pets in springs', 'Stay on marked trails'],
    reason: 'Perfect for your love of swimming and photography',
    designations: ['state_park'],
    website: 'https://www.floridastateparks.org/parks-and-trails/ichetucknee-springs-state-park',
    allowsPets: false,
    wheelchairAccessible: true,
    hasRestrooms: true,
    hasParking: true,
    hasPicnicAreas: true,
    hasTrails: true,
    petFriendly: false,
    freeEntry: false,
    familyFriendly: true
  },
  {
    id: '2',
    name: 'Paynes Prairie Preserve State Park',
    description: 'Vast savanna with incredible wildlife viewing including wild horses, bison, and over 270 bird species.',
    distance: 8,
    rating: 3.8,
    activities: ['birding', 'hiking', 'photography', 'wildlife viewing'],
    lat: 29.5833,
    lon: -82.3167,
    amenities: ['visitor center', 'trails', 'observation tower', 'parking', 'restrooms', 'accessible restrooms'],
    hours: '8:00 AM - sunset',
    fees: '$4 per vehicle',
    regulations: ['Stay on designated trails', 'No feeding wildlife', 'Leashed pets only'],
    reason: 'Excellent birding matches your interests',
    designations: ['state_park', 'national_wildlife_refuge'],
    website: 'https://www.floridastateparks.org/parks-and-trails/paynes-prairie-preserve-state-park',
    allowsPets: true,
    wheelchairAccessible: false,
    hasRestrooms: true,
    hasParking: true,
    hasPicnicAreas: false,
    hasTrails: true,
    petFriendly: true,
    freeEntry: false,
    familyFriendly: true
  },
  {
    id: '3',
    name: 'Devil\'s Den',
    description: 'Underground spring inside a dry cave, perfect for snorkeling and cave diving in crystal clear water.',
    distance: 45,
    rating: 4.7,
    activities: ['snorkeling', 'diving', 'photography', 'cave exploration'],
    lat: 29.4833,
    lon: -82.4667,
    amenities: ['equipment rental', 'changing rooms', 'parking', 'snack bar'],
    hours: '8:00 AM - 5:00 PM',
    fees: '$15-30 depending on activity',
    regulations: ['Certification required for scuba', 'No children under 6', 'Safety briefing required'],
    reason: 'Unique photography opportunities underground',
    designations: ['historic_landmark'],
    website: 'https://devilsden.com',
    allowsPets: false,
    wheelchairAccessible: false,
    hasRestrooms: true,
    hasParking: true,
    hasPicnicAreas: false,
    hasTrails: false,
    petFriendly: false,
    freeEntry: false,
    familyFriendly: false
  },
  {
    id: '4',
    name: 'Blue Spring State Park',
    description: 'Famous manatee sanctuary with boardwalk viewing and crystal spring swimming area.',
    distance: 35,
    rating: 5.0, // Perfect 5-star rating
    activities: ['manatee viewing', 'swimming', 'hiking', 'photography'],
    lat: 28.9167,
    lon: -81.3333,
    amenities: ['wheelchair accessible boardwalk', 'swimming area', 'paved paths', 'visitor center', 'accessible restrooms', 'accessible parking'],
    hours: '8:00 AM - sunset',
    fees: '$6 per vehicle',
    regulations: ['No swimming during manatee season', 'Quiet observation required', 'No flash photography of manatees'],
    reason: 'Amazing wildlife photography with manatees',
    designations: ['state_park', 'national_wildlife_refuge'],
    website: 'https://www.floridastateparks.org/parks-and-trails/blue-spring-state-park',
    allowsPets: true,
    wheelchairAccessible: true,
    hasRestrooms: true,
    hasParking: true,
    hasPicnicAreas: true,
    hasTrails: true,
    petFriendly: true,
    freeEntry: false,
    familyFriendly: true
  },
  {
    id: '5',
    name: 'Rainbow Springs State Park',
    description: 'One of Florida\'s largest springs with swimming, kayaking, and beautiful rainbow-colored reflections.',
    distance: 25,
    rating: 4.2,
    activities: ['swimming', 'kayaking', 'tubing', 'hiking'],
    lat: 29.1000,
    lon: -82.4333,
    amenities: ['swimming area', 'kayak launch', 'paved paths', 'concessions', 'accessible restrooms', 'accessible parking'],
    hours: '8:00 AM - sunset',
    fees: '$6 per vehicle',
    regulations: ['No glass in swimming area', 'Leashed pets only', 'No diving'],
    reason: 'Perfect for easy hiking and water activities',
    designations: ['state_park'],
    website: 'https://www.floridastateparks.org/parks-and-trails/rainbow-springs-state-park',
    allowsPets: true,
    wheelchairAccessible: true,
    hasRestrooms: true,
    hasParking: true,
    hasPicnicAreas: true,
    hasTrails: true,
    petFriendly: true,
    freeEntry: false,
    familyFriendly: true
  },
  {
    id: '6',
    name: 'Ginnie Springs',
    description: 'Popular spring complex with multiple springs, excellent for swimming, snorkeling, and cave diving.',
    distance: 18,
    rating: 2.9,
    activities: ['swimming', 'snorkeling', 'diving', 'camping'],
    lat: 29.8333,
    lon: -82.7000,
    amenities: ['camping', 'equipment rental', 'food service', 'parking'],
    hours: '8:00 AM - 8:00 PM',
    fees: '$15-25 per person',
    regulations: ['ID required', 'No alcohol', 'Proper dive certification required'],
    reason: 'Great for underwater photography',
    designations: ['wilderness_area'],
    allowsPets: false,
    wheelchairAccessible: false,
    hasRestrooms: true,
    hasParking: true,
    hasPicnicAreas: false,
    hasTrails: false,
    petFriendly: false,
    freeEntry: false,
    familyFriendly: false
  },
  {
    id: '7',
    name: 'Gainesville-Hawthorne State Trail',
    description: 'A 16-mile paved trail perfect for biking, walking, and horseback riding through beautiful Florida countryside.',
    distance: 5,
    // rating: undefined, // No rating yet - new trail section
    activities: ['biking', 'hiking', 'photography'],
    lat: 29.6516,
    lon: -82.3248,
    amenities: ['accessible parking', 'accessible restrooms', 'water fountains', 'fully paved trail', 'wheelchair accessible'],
    hours: '8:00 AM - sunset',
    fees: 'Free',
    regulations: ['Stay on designated trail', 'Leashed pets only', 'No motorized vehicles'],
    reason: 'Great for easy hiking and biking',
    designations: ['state_trail'],
    allowsPets: true,
    wheelchairAccessible: true,
    hasRestrooms: true,
    hasParking: true,
    hasPicnicAreas: false,
    hasTrails: true,
    petFriendly: true,
    freeEntry: true,
    familyFriendly: true
  },
  {
    id: '8',
    name: 'Juniper Springs Recreation Area',
    description: 'Lesser-known spring with natural swimming hole and peaceful hiking trails.',
    distance: 55,
    rating: 3.2, // Lower rating example
    activities: ['swimming', 'hiking', 'photography'],
    lat: 29.1833,
    lon: -81.7167,
    amenities: ['restrooms', 'parking', 'trails'],
    hours: '8:00 AM - sunset',
    fees: '$6 per vehicle',
    regulations: ['No glass containers', 'Leashed pets only', 'Stay on marked trails'],
    reason: 'Peaceful alternative to crowded springs',
    designations: ['national_forest'],
    allowsPets: true,
    wheelchairAccessible: false,
    hasRestrooms: true,
    hasParking: true,
    hasPicnicAreas: false,
    hasTrails: true,
    petFriendly: true,
    freeEntry: false,
    familyFriendly: true
  },
  {
    id: '9',
    name: 'Hidden Creek Nature Preserve',
    description: 'New nature preserve with undeveloped trails and wildlife viewing opportunities.',
    distance: 22,
    // rating: undefined, // No rating yet - new place
    activities: ['hiking', 'wildlife viewing', 'photography'],
    lat: 29.7500,
    lon: -82.5000,
    amenities: ['parking', 'trails'],
    hours: 'Dawn to dusk',
    fees: 'Free',
    regulations: ['Trail use only', 'No camping', 'Pack out all trash'],
    reason: 'Newly discovered peaceful trails',
    designations: ['wilderness_area'],
    allowsPets: true,
    wheelchairAccessible: false,
    hasRestrooms: false,
    hasParking: true,
    hasPicnicAreas: false,
    hasTrails: true,
    petFriendly: true,
    freeEntry: true,
    familyFriendly: true
  },
  {
    id: '10',
    name: 'Crystal River National Wildlife Refuge',
    description: 'Premier manatee viewing destination with guided tours and pristine spring waters.',
    distance: 42,
    rating: 4.9,
    activities: ['manatee viewing', 'kayaking', 'photography', 'wildlife viewing'],
    lat: 28.9000,
    lon: -82.6000,
    amenities: ['wheelchair accessible visitor center', 'accessible parking', 'guided tours', 'accessible restrooms', 'paved walkways'],
    hours: '7:30 AM - 5:00 PM',
    fees: '$8 per vehicle',
    regulations: ['No swimming near manatees', 'Quiet watercraft only', 'Licensed guides required'],
    reason: 'World-class manatee viewing experience',
    designations: ['national_wildlife_refuge'],
    allowsPets: false,
    wheelchairAccessible: true,
    hasRestrooms: true,
    hasParking: true,
    hasPicnicAreas: false,
    hasTrails: false,
    petFriendly: false,
    freeEntry: false,
    familyFriendly: true
  },
  {
    id: '11',
    name: 'Abandoned Phosphate Mine Trail',
    description: 'Reclaimed mining area with challenging terrain and unique geological formations.',
    distance: 28,
    rating: 1.5,
    activities: ['hiking', 'photography'],
    lat: 29.2000,
    lon: -82.1000,
    amenities: ['parking'],
    hours: 'Dawn to dusk',
    fees: 'Free',
    regulations: ['Enter at your own risk', 'No facilities available', 'Unstable terrain'],
    reason: 'Unique but challenging terrain',
    designations: ['wilderness_area'],
    allowsPets: true,
    wheelchairAccessible: false,
    hasRestrooms: false,
    hasParking: true,
    hasPicnicAreas: false,
    hasTrails: true,
    petFriendly: true,
    freeEntry: true,
    familyFriendly: false
  }
]

export const sampleDesignations: Designation[] = [
  {
    id: 'state_park',
    name: 'State Park',
    description: 'Protected areas designated by individual states for preservation, recreation, and education.'
  },
  {
    id: 'national_park',
    name: 'National Park',
    description: 'Areas of exceptional natural beauty and significance protected by the federal government.'
  },
  {
    id: 'national_forest',
    name: 'National Forest',
    description: 'Public lands managed by the U.S. Forest Service for multiple uses including recreation and conservation.'
  },
  {
    id: 'world_heritage',
    name: 'UNESCO World Heritage Site',
    description: 'Sites recognized by UNESCO for their outstanding universal value to humanity.'
  },
  {
    id: 'dark_sky',
    name: 'Dark Sky Place',
    description: 'Areas with exceptional quality of starry nights and a nocturnal environment protected for scientific study.'
  },
  {
    id: 'national_wildlife_refuge',
    name: 'National Wildlife Refuge',
    description: 'Protected areas administered by the U.S. Fish and Wildlife Service for wildlife conservation.'
  },
  {
    id: 'wilderness_area',
    name: 'Wilderness Area',
    description: 'Pristine areas where natural processes operate freely and human impact is minimal.'
  },
  {
    id: 'historic_landmark',
    name: 'National Historic Landmark',
    description: 'Sites designated for their exceptional value in representing American history.'
  },
  {
    id: 'state_trail',
    name: 'State Trail',
    description: 'Designated trail systems maintained by the state for recreation and transportation.'
  }
]

export const sampleTaxonomies: Taxonomy[] = [
  {
    id: 'waterfall',
    name: 'Waterfall',
    description: 'A waterfall is a point in a river or stream where water flows over a vertical drop or a series of steep drops.',
    aliases: ['Falls', 'Cascade']
  },
  {
    id: 'canyon',
    name: 'Canyon',
    description: 'A canyon, or gorge, is a deep cleft between escarpments or cliffs resulting from weathering and erosion.',
    aliases: ['Gorge', 'Ravine']
  },
  {
    id: 'spring',
    name: 'Spring',
    description: 'A natural formation where groundwater emerges from the earth, often creating a pool of clear water.',
    aliases: ['Natural Spring', 'Artesian Spring']
  },
  {
    id: 'cave',
    name: 'Cave',
    description: 'A natural underground space large enough for a human to enter, formed by weathering of rock.',
    aliases: ['Cavern', 'Grotto']
  },
  {
    id: 'wildlife_viewing',
    name: 'Wildlife Viewing Area',
    description: 'A designated area or structure specifically designed for observing wildlife in their natural habitat.',
    aliases: ['Observation Point', 'Wildlife Blind']
  },
  {
    id: 'historic_site',
    name: 'Historic Site',
    description: 'A location of historical significance, often featuring preserved structures or archaeological remains.',
    aliases: ['Historical Landmark', 'Heritage Site']
  },
  {
    id: 'boardwalk',
    name: 'Boardwalk',
    description: 'An elevated walkway, typically made of wood, designed to protect sensitive ecosystems while allowing access.',
    aliases: ['Elevated Trail', 'Wooden Walkway']
  },
  {
    id: 'overlook',
    name: 'Scenic Overlook',
    description: 'An elevated vantage point offering panoramic views of the surrounding landscape.',
    aliases: ['Viewpoint', 'Vista', 'Lookout']
  }
]

export const samplePOIs: POI[] = [
  // POIs in Ichetucknee Springs
  {
    id: 'poi-1',
    name: 'Ichetucknee Head Spring',
    description: 'The main spring and source of the Ichetucknee River, featuring crystal-clear water at a constant 72°F.',
    lat: 29.9840,
    lon: -82.7680,
    rating: 4.9,
    taxonomies: ['spring'],
    placeId: '1'
  },
  {
    id: 'poi-2',
    name: 'Blue Hole Spring',
    description: 'A deep, circular spring pool popular for swimming and snorkeling with excellent visibility.',
    lat: 29.9825,
    lon: -82.7655,
    rating: 3.4,
    taxonomies: ['spring'],
    placeId: '1'
  },
  
  // POIs in Paynes Prairie
  {
    id: 'poi-3',
    name: 'La Chua Trail Observation Platform',
    description: 'Elevated platform offering spectacular views of wildlife including alligators, birds, and wild horses.',
    lat: 29.5850,
    lon: -82.3180,
    rating: 4.8,
    taxonomies: ['wildlife_viewing', 'boardwalk'],
    placeId: '2'
  },
  {
    id: 'poi-4',
    name: 'Bolen Bluff Trail Overlook',
    description: 'Scenic overlook providing panoramic views of the vast prairie savanna ecosystem.',
    lat: 29.5820,
    lon: -82.3150,
    rating: 2.7,
    taxonomies: ['overlook', 'wildlife_viewing'],
    placeId: '2'
  },
  
  // POIs in Devil's Den
  {
    id: 'poi-5',
    name: 'Devil\'s Den Cave',
    description: 'Underground spring cave with 54-foot deep crystal-clear water, perfect for snorkeling and diving.',
    lat: 29.4833,
    lon: -82.4667,
    rating: 4.8,
    taxonomies: ['cave', 'spring'],
    placeId: '3'
  },
  
  // POIs in Blue Spring
  {
    id: 'poi-6',
    name: 'Blue Spring Run',
    description: 'The main spring boil producing 104 million gallons of 72°F water daily, winter home to manatees.',
    lat: 28.9170,
    lon: -82.3335,
    rating: 5.0, // Perfect 5-star rating
    taxonomies: ['spring', 'wildlife_viewing'],
    placeId: '4'
  },
  {
    id: 'poi-7',
    name: 'Manatee Viewing Boardwalk',
    description: 'Dedicated boardwalk for observing manatees during winter months with educational signage.',
    lat: 28.9165,
    lon: -82.3330,
    // rating: undefined, // No rating yet - recently renovated
    taxonomies: ['boardwalk', 'wildlife_viewing'],
    placeId: '4'
  },
  
  // POIs in Rainbow Springs
  {
    id: 'poi-8',
    name: 'Rainbow Springs Headwater',
    description: 'The main spring producing crystal-clear water with beautiful rainbow-colored reflections.',
    lat: 29.1005,
    lon: -82.4340,
    rating: 3.6,
    taxonomies: ['spring'],
    placeId: '5'
  },
  
  // POIs in Ginnie Springs
  {
    id: 'poi-9',
    name: 'Ginnie Spring',
    description: 'The main spring with a large basin perfect for swimming and the entrance to an extensive cave system.',
    lat: 29.8335,
    lon: -82.7005,
    rating: 2.3,
    taxonomies: ['spring', 'cave'],
    placeId: '6'
  },
  {
    id: 'poi-10',
    name: 'Devil\'s Eye Spring',
    description: 'A smaller, deeper spring known for its cave diving opportunities and crystal-clear water.',
    lat: 29.8330,
    lon: -82.7000,
    // rating: undefined, // No rating yet - restricted access location
    taxonomies: ['spring', 'cave'],
    placeId: '6'
  },
  
  // POI in Juniper Springs with lower rating
  {
    id: 'poi-11',
    name: 'Juniper Spring Pool',
    description: 'Small natural spring pool with aging facilities but peaceful natural setting.',
    lat: 29.1835,
    lon: -81.7165,
    rating: 3.1, // Lower rating example
    taxonomies: ['spring'],
    placeId: '8'
  },
  
  // POI in Hidden Creek Nature Preserve with no rating
  {
    id: 'poi-12',
    name: 'Hidden Creek Waterfall',
    description: 'Small seasonal waterfall discovered recently, not yet fully developed for visitors.',
    lat: 29.7505,
    lon: -82.5010,
    // rating: undefined, // No rating yet - newly discovered
    taxonomies: ['waterfall'],
    placeId: '9'
  },
  
  {
    id: 'poi-13',
    name: 'Abandoned Quarry Overlook',
    description: 'Former limestone quarry now filled with water, offering unique photography opportunities.',
    lat: 29.6000,
    lon: -82.4000,
    rating: 1.8,
    taxonomies: ['overlook'],
    placeId: '9'
  },
  {
    id: 'poi-14',
    name: 'Secret Cave Entrance',
    description: 'Recently discovered cave entrance with limited access, not yet fully explored.',
    lat: 29.4500,
    lon: -82.6000,
    taxonomies: ['cave'],
    placeId: '3'
  },
  {
    id: 'poi-15',
    name: 'Crystal Springs',
    description: 'Main spring at Crystal River, famous for year-round manatee viewing and crystal-clear water.',
    lat: 28.9005,
    lon: -82.6005,
    rating: 4.8,
    taxonomies: ['spring', 'wildlife_viewing'],
    placeId: '10'
  },
  {
    id: 'poi-16',
    name: 'Kings Bay Springs',
    description: 'Network of warm springs in Crystal River providing manatee habitat.',
    lat: 28.8995,
    lon: -82.5995,
    rating: 4.6,
    taxonomies: ['spring', 'wildlife_viewing'],
    placeId: '10'
  },
  {
    id: 'poi-17',
    name: 'Mine Pit Overlook',
    description: 'Dangerous overlook of abandoned phosphate mine with poor safety conditions.',
    lat: 29.2005,
    lon: -82.1005,
    rating: 1.2,
    taxonomies: ['overlook'],
    placeId: '11'
  },
  {
    id: 'poi-18',
    name: 'Forgotten Falls',
    description: 'Small intermittent waterfall, rarely visible except during heavy rains.',
    lat: 29.3500,
    lon: -82.2500,
    taxonomies: ['waterfall'],
    placeId: '8'
  }
]

export function getRecommendations(preferences: any): Place[] {
  return samplePlaces
    .filter(place => {
      const hasMatchingActivity = place.activities.some(activity => preferences.activities.includes(activity))
      
      if (!hasMatchingActivity) return false
      
      if (!place.distance) return true
      
      if (preferences.travelEnabled) {
        if (preferences.distanceMode === 'distance') {
          return place.distance <= (preferences.distance || 25)
        } else if (preferences.distanceMode === 'time') {
          const totalMinutes = (preferences.driveTimeHours || 0) * 60 + (preferences.driveTimeMinutes || 0)
          const maxDistance = (totalMinutes / 60) * 50
          return place.distance <= maxDistance
        }
      }
      
      return place.distance <= (preferences.distance || 25)
    })
    .map(place => ({
      ...place,
      reason: generateReasonText(place, preferences),
      calculatedDistance: place.distance,
      pois: getPOIsForPlace(place.id)
    }))
    .sort((a, b) => (b.rating || 0) - (a.rating || 0)) // Handle undefined ratings
}

export function getNearbyPlaces(): Place[] {
  return samplePlaces
    .filter(place => place.distance && place.distance <= 30)
    .map(place => ({
      ...place,
      calculatedDistance: place.distance,
      pois: getPOIsForPlace(place.id)
    }))
    .sort((a, b) => (a.distance || 0) - (b.distance || 0))
}

export function searchPlaces(query: string): Place[] {
  const lowercaseQuery = query.toLowerCase()
  return samplePlaces.filter(place => 
    place.name.toLowerCase().includes(lowercaseQuery) ||
    place.description.toLowerCase().includes(lowercaseQuery) ||
    place.activities.some(activity => activity.toLowerCase().includes(lowercaseQuery))
  ).map(place => ({
    ...place,
    pois: getPOIsForPlace(place.id)
  }))
}

export function searchPOIs(query: string): POI[] {
  const lowercaseQuery = query.toLowerCase()
  return samplePOIs.filter(poi => 
    poi.name.toLowerCase().includes(lowercaseQuery) ||
    poi.description.toLowerCase().includes(lowercaseQuery) ||
    poi.taxonomies.some(taxonomyId => {
      const taxonomy = sampleTaxonomies.find(t => t.id === taxonomyId)
      return taxonomy && (
        taxonomy.name.toLowerCase().includes(lowercaseQuery) ||
        taxonomy.aliases.some(alias => alias.toLowerCase().includes(lowercaseQuery))
      )
    })
  )
}

export function searchAll(query: string): { places: Place[], pois: POI[] } {
  // If query is empty, return all data (useful for filtering without search)
  if (!query.trim()) {
    return {
      places: samplePlaces.map(place => ({
        ...place,
        pois: getPOIsForPlace(place.id)
      })),
      pois: samplePOIs
    }
  }
  
  return {
    places: searchPlaces(query),
    pois: searchPOIs(query)
  }
}

export function getPOIsForPlace(placeId: string): POI[] {
  return samplePOIs.filter(poi => poi.placeId === placeId)
}

export function getPOIById(poiId: string): POI | undefined {
  return samplePOIs.find(poi => poi.id === poiId)
}

export function getPlaceById(placeId: string): Place | undefined {
  const place = samplePlaces.find(p => p.id === placeId)
  if (place) {
    return {
      ...place,
      pois: getPOIsForPlace(place.id)
    }
  }
  return undefined
}

export function getTaxonomyById(taxonomyId: string): Taxonomy | undefined {
  return sampleTaxonomies.find(taxonomy => taxonomy.id === taxonomyId)
}

export function getAllTaxonomies(): Taxonomy[] {
  return sampleTaxonomies
}

export function getTaxonomiesWithCounts(): (Taxonomy & { count: number })[] {
  return sampleTaxonomies.map(taxonomy => ({
    ...taxonomy,
    count: samplePOIs.filter(poi => poi.taxonomies.includes(taxonomy.id)).length
  }))
}

export function getPOIsByTaxonomy(taxonomyId: string): POI[] {
  return samplePOIs.filter(poi => poi.taxonomies.includes(taxonomyId))
}

export function getAllPOIs(): POI[] {
  return samplePOIs
}

export function getNearbyPOIs(): POI[] {
  return samplePOIs.filter(poi => 
    samplePlaces.some(place => 
      place.id === poi.placeId && place.distance && place.distance <= 30
    )
  )
}

function generateReasonText(place: Place, preferences: any): string {
  const matchingActivities = place.activities.filter(activity => 
    preferences.activities.includes(activity)
  )
  
  if (matchingActivities.length > 0) {
    return `Perfect for your love of ${matchingActivities.join(' and ')}`
  }
  
  if (place.distance && place.distance <= preferences.distance) {
    return `Within your preferred ${preferences.distance} mile radius`
  }
  
  return 'Highly rated destination in your area'
}

export function getAllDesignations(): Designation[] {
  return sampleDesignations
}

export function getDesignationsWithCounts(): (Designation & { count: number })[] {
  return sampleDesignations.map(designation => ({
    ...designation,
    count: samplePlaces.filter(place => place.designations?.includes(designation.id)).length
  }))
}

export function getDesignationById(designationId: string): Designation | undefined {
  return sampleDesignations.find(designation => designation.id === designationId)
}

export function getDesignationNames(designationIds: string[]): string[] {
  return designationIds
    .map(id => getDesignationById(id)?.name)
    .filter((name): name is string => Boolean(name))
}

export function getPlacesByDesignation(designationId: string): Place[] {
  return samplePlaces.filter(place => place.designations?.includes(designationId))
    .map(place => ({
      ...place,
      pois: getPOIsForPlace(place.id)
    }))
}

// Weather data simulation
export function getCurrentWeather(placeId?: string) {
  return {
    temp: 78,
    condition: 'Sunny',
    humidity: 65,
    windSpeed: 8,
    uvIndex: 6,
    sunrise: '7:12 AM',
    sunset: '7:45 PM'
  }
}

export function getForecast(placeId?: string) {
  return [
    { date: '2024-01-16', high: 80, low: 62, condition: 'Sunny', precip: 0 },
    { date: '2024-01-17', high: 82, low: 64, condition: 'Partly Cloudy', precip: 10 },
    { date: '2024-01-18', high: 75, low: 58, condition: 'Scattered Showers', precip: 60 }
  ]
}

// Filter functions for search results
export function applyFiltersToPlaces(places: Place[], filters: any, favoritePlaces: string[] = [], discoveredPlaces: string[] = [], savedPlaces: string[] = []): Place[] {
  return places.filter(place => {
    // Favorites filter - only show favorited places if enabled
    if (filters.other?.favorites && !favoritePlaces.includes(place.id)) {
      return false
    }

    // Undiscovered filter - show places that are NOT discovered AND NOT (saved AND discovered)
    if (filters.other?.undiscovered) {
      const isDiscovered = discoveredPlaces.includes(place.id)
      const isBothSavedAndDiscovered = savedPlaces.includes(place.id) && discoveredPlaces.includes(place.id)
      if (isDiscovered || isBothSavedAndDiscovered) {
        return false
      }
    }

    // Discovered filter - show places that are discovered (including saved + discovered)
    if (filters.other?.discovered && !discoveredPlaces.includes(place.id)) {
      return false
    }

    // Saved filter - show places that are saved (including saved + discovered)
    if (filters.other?.saved && !savedPlaces.includes(place.id)) {
      return false
    }

    // Saved & Discovered filter - show places that are BOTH saved AND discovered
    if (filters.other?.savedAndDiscovered) {
      const isBothSavedAndDiscovered = savedPlaces.includes(place.id) && discoveredPlaces.includes(place.id)
      if (!isBothSavedAndDiscovered) {
        return false
      }
    }

    // Rating filter - place must meet minimum rating (handle undefined ratings)
    if (filters.rating !== null && filters.rating !== undefined) {
      if (!place.rating || place.rating < filters.rating) {
        return false
      }
    }

    // Activities filter
    if (filters.activities && filters.activities.length > 0) {
      const hasMatchingActivity = filters.activities.some((activity: string) => 
        place.activities.includes(activity)
      )
      if (!hasMatchingActivity) return false
    }

    // Amenities filter
    if (filters.amenities && filters.amenities.length > 0) {
      const hasMatchingAmenity = filters.amenities.some((amenity: string) => 
        place.amenities.includes(amenity)
      )
      if (!hasMatchingAmenity) return false
    }

    // Designations filter
    if (filters.designations && filters.designations.length > 0) {
      const hasMatchingDesignation = filters.designations.some((designation: string) => 
        place.designations?.includes(designation)
      )
      if (!hasMatchingDesignation) return false
    }

    // Other filters - check place attributes
    if (filters.other) {
      if (filters.other.petFriendly && !place.petFriendly) return false
      if (filters.other.freeEntry && !place.freeEntry) return false
      if (filters.other.familyFriendly && !place.familyFriendly) return false
    }

    // Accessibility filter
    if (filters.accessibility && filters.accessibility.length > 0) {
      const hasMatchingAccessibility = filters.accessibility.some((accessibility: string) => {
        switch (accessibility) {
          case 'wheelchair':
            return place.wheelchairAccessible
          case 'paved-paths':
            return place.amenities.some(amenity => 
              amenity.toLowerCase().includes('paved') || 
              amenity.toLowerCase().includes('wheelchair accessible')
            )
          case 'accessible-restrooms':
            return place.amenities.some(amenity => 
              amenity.toLowerCase().includes('accessible restrooms') ||
              amenity.toLowerCase().includes('accessible restroom')
            )
          case 'accessible-parking':
            return place.amenities.some(amenity => 
              amenity.toLowerCase().includes('accessible parking')
            )
          default:
            return false
        }
      })
      if (!hasMatchingAccessibility) return false
    }

    return true
  })
}

export function applyFiltersToPOIs(pois: POI[], filters: any, favoritePOIs: string[] = [], discoveredPOIs: string[] = [], savedPOIs: string[] = []): POI[] {
  return pois.filter(poi => {
    // Favorites filter - only show favorited POIs if enabled
    if (filters.other?.favorites && !favoritePOIs.includes(poi.id)) {
      return false
    }

    // Undiscovered filter - show POIs that are NOT discovered AND NOT (saved AND discovered)
    if (filters.other?.undiscovered) {
      const isDiscovered = discoveredPOIs.includes(poi.id)
      const isBothSavedAndDiscovered = savedPOIs.includes(poi.id) && discoveredPOIs.includes(poi.id)
      if (isDiscovered || isBothSavedAndDiscovered) {
        return false
      }
    }

    // Discovered filter - show POIs that are discovered (including saved + discovered)
    if (filters.other?.discovered && !discoveredPOIs.includes(poi.id)) {
      return false
    }

    // Saved filter - show POIs that are saved (including saved + discovered)
    if (filters.other?.saved && !savedPOIs.includes(poi.id)) {
      return false
    }

    // Saved & Discovered filter - show POIs that are BOTH saved AND discovered
    if (filters.other?.savedAndDiscovered) {
      const isBothSavedAndDiscovered = savedPOIs.includes(poi.id) && discoveredPOIs.includes(poi.id)
      if (!isBothSavedAndDiscovered) {
        return false
      }
    }

    // Rating filter - POI must meet minimum rating (handle undefined ratings)
    if (filters.rating !== null && filters.rating !== undefined) {
      if (!poi.rating || poi.rating < filters.rating) {
        return false
      }
    }

    // POI Types filter (taxonomies)
    if (filters.poiTypes && filters.poiTypes.length > 0) {
      const hasMatchingType = filters.poiTypes.some((type: string) => 
        poi.taxonomies.includes(type)
      )
      if (!hasMatchingType) return false
    }

    return true
  })
}

// New function to get places that contain POIs matching taxonomy filters
export function getPlacesWithMatchingPOIs(taxonomyIds: string[], filters: any, favoritePlaces: string[] = [], favoritePOIs: string[] = [], discoveredPlaces: string[] = [], discoveredPOIs: string[] = [], savedPlaces: string[] = [], savedPOIs: string[] = []): Place[] {
  if (!taxonomyIds || taxonomyIds.length === 0) return []
  
  // Find all POIs that match the taxonomy filter AND apply POI-specific filters
  const matchingPOIs = samplePOIs.filter(poi => {
    // Must match taxonomy
    const matchesTaxonomy = poi.taxonomies.some(taxonomy => taxonomyIds.includes(taxonomy))
    if (!matchesTaxonomy) return false
    
    // Apply POI-specific filters (rating, favorites, undiscovered, discovered, saved)
    if (filters.rating !== null && filters.rating !== undefined && poi.rating && poi.rating < filters.rating) {
      return false
    }
    
    if (filters.other?.favorites && !favoritePOIs.includes(poi.id)) {
      return false
    }
    
    // Undiscovered filter - show POIs that are NOT discovered AND NOT (saved AND discovered)
    if (filters.other?.undiscovered) {
      const isDiscovered = discoveredPOIs.includes(poi.id)
      const isBothSavedAndDiscovered = savedPOIs.includes(poi.id) && discoveredPOIs.includes(poi.id)
      if (isDiscovered || isBothSavedAndDiscovered) {
        return false
      }
    }
    
    // Discovered filter - show POIs that are discovered (including saved + discovered)
    if (filters.other?.discovered && !discoveredPOIs.includes(poi.id)) {
      return false
    }
    
    // Saved filter - show POIs that are saved (including saved + discovered)
    if (filters.other?.saved && !savedPOIs.includes(poi.id)) {
      return false
    }
    
    // Saved & Discovered filter - show POIs that are BOTH saved AND discovered
    if (filters.other?.savedAndDiscovered) {
      const isBothSavedAndDiscovered = savedPOIs.includes(poi.id) && discoveredPOIs.includes(poi.id)
      if (!isBothSavedAndDiscovered) {
        return false
      }
    }
    
    return true
  })
  
  // Get unique place IDs from matching POIs
  const placeIds = [...new Set(matchingPOIs.map(poi => poi.placeId))]
  
  // If no matching POIs have place IDs, return empty array
  if (placeIds.length === 0) return []
  
  // Get the places and apply place-specific filters
  const places = placeIds
    .map(placeId => samplePlaces.find(place => place.id === placeId))
    .filter((place): place is Place => Boolean(place))
    .map(place => ({
      ...place,
      pois: getPOIsForPlace(place.id)
    }))
  
  return applyFiltersToPlaces(places, filters, favoritePlaces, discoveredPlaces, savedPlaces)
}

export function applyFiltersToSearchResults(
  results: { places: Place[], pois: POI[] }, 
  filters: any,
  favoritePlaces: string[] = [],
  favoritePOIs: string[] = [],
  discoveredPlaces: string[] = [],
  discoveredPOIs: string[] = [],
  savedPlaces: string[] = [],
  savedPOIs: string[] = [],
  userLocation?: { latitude: number, longitude: number } | null
): { places: Place[], pois: POI[] } {
  // Apply basic filters to places first
  let filteredPlaces = applyFiltersToPlaces(results.places, filters, favoritePlaces, discoveredPlaces, savedPlaces)
  
  // Apply distance filtering based on travel filter state and location availability
  if (userLocation) {
    let maxDistance: number
    
    if (filters.travel?.enabled) {
      // Travel filter is active - use user's specified values
      if (filters.travel?.distanceMode === 'distance') {
        maxDistance = filters.travel?.distance || 25
      } else {
        // Convert drive time to approximate distance
        // Rough estimate: average driving speed in Florida ~50 mph
        const totalMinutes = (filters.travel?.driveTimeHours || 0) * 60 + (filters.travel?.driveTimeMinutes || 0)
        maxDistance = (totalMinutes / 60) * 50 // Convert to miles
      }
    } else {
      // Travel filter is NOT active - apply default 100 mile radius
      maxDistance = 100
    }
    
    // Filter places by distance
    filteredPlaces = filteredPlaces.filter(place => {
      if (!place.calculatedDistance) return false
      return place.calculatedDistance <= maxDistance
    })
  }
  
  // Get the IDs of places that passed the place-specific filters
  const validPlaceIds = filteredPlaces.map(place => place.id)
  
  // Apply basic filters to POIs
  let filteredPOIs = applyFiltersToPOIs(results.pois, filters, favoritePOIs, discoveredPOIs, savedPOIs)
  
  // Apply distance filtering to POIs based on travel filter state and location availability
  if (userLocation) {
    let maxDistance: number
    
    if (filters.travel?.enabled) {
      // Travel filter is active - use user's specified values
      if (filters.travel?.distanceMode === 'distance') {
        maxDistance = filters.travel?.distance || 25
      } else {
        // Convert drive time to approximate distance
        const totalMinutes = (filters.travel?.driveTimeHours || 0) * 60 + (filters.travel?.driveTimeMinutes || 0)
        maxDistance = (totalMinutes / 60) * 50
      }
    } else {
      // Travel filter is NOT active - apply default 100 mile radius
      maxDistance = 100
    }
    
    // Filter POIs by distance
    filteredPOIs = filteredPOIs.filter(poi => {
      if (!poi.calculatedDistance) return false
      return poi.calculatedDistance <= maxDistance
    })
  }
  
  // Check if any place-specific filters are applied
  // Note: favorites, saved, discovered, undiscovered, and savedAndDiscovered are NOT place-specific
  // They should be applied independently to places and POIs
  const hasPlaceSpecificFilters = (
    (filters.activities && filters.activities.length > 0) ||
    (filters.amenities && filters.amenities.length > 0) ||
    (filters.designations && filters.designations.length > 0) ||
    (filters.accessibility && filters.accessibility.length > 0) ||
    (filters.other && (
      filters.other.petFriendly ||
      filters.other.freeEntry ||
      filters.other.familyFriendly
    ))
  )
  
  // If place-specific filters are applied, only include POIs from places that meet those criteria
  if (hasPlaceSpecificFilters) {
    filteredPOIs = filteredPOIs.filter(poi => {
      // All POIs must have a placeId - only keep POIs from places that passed the place filters
      return validPlaceIds.includes(poi.placeId)
    })
  }
  
  // Handle POI type (taxonomy) filters specially
  if (filters.poiTypes && filters.poiTypes.length > 0) {
    // For POIs: Only include POIs that match the selected taxonomies
    filteredPOIs = filteredPOIs.filter(poi => 
      poi.taxonomies.some(taxonomy => filters.poiTypes.includes(taxonomy))
    )
    
    // For Places: Only include places that contain POIs matching the selected taxonomies
    const placesWithMatchingPOIs = getPlacesWithMatchingPOIs(filters.poiTypes, filters, favoritePlaces, favoritePOIs, discoveredPlaces, discoveredPOIs, savedPlaces, savedPOIs)
    
    // Replace filtered places with only those that have matching POIs
    filteredPlaces = placesWithMatchingPOIs
  }
  
  return {
    places: filteredPlaces,
    pois: filteredPOIs
  }
}

// Location data for Florida cities and state
export const sampleLocations: Location[] = [
  // Major Florida cities
  { id: 'miami-fl', name: 'Miami', state: 'FL', type: 'city', latitude: 25.7617, longitude: -80.1918 },
  { id: 'tampa-fl', name: 'Tampa', state: 'FL', type: 'city', latitude: 27.9506, longitude: -82.4572 },
  { id: 'orlando-fl', name: 'Orlando', state: 'FL', type: 'city', latitude: 28.5383, longitude: -81.3792 },
  { id: 'jacksonville-fl', name: 'Jacksonville', state: 'FL', type: 'city', latitude: 30.3322, longitude: -81.6557 },
  { id: 'tallahassee-fl', name: 'Tallahassee', state: 'FL', type: 'city', latitude: 30.4518, longitude: -84.27277 },
  { id: 'fort-lauderdale-fl', name: 'Fort Lauderdale', state: 'FL', type: 'city', latitude: 26.1224, longitude: -80.1373 },
  { id: 'st-petersburg-fl', name: 'St. Petersburg', state: 'FL', type: 'city', latitude: 27.7676, longitude: -82.6403 },
  { id: 'hialeah-fl', name: 'Hialeah', state: 'FL', type: 'city', latitude: 25.8576, longitude: -80.2781 },
  { id: 'port-st-lucie-fl', name: 'Port St. Lucie', state: 'FL', type: 'city', latitude: 27.2937, longitude: -80.3501 },
  { id: 'cape-coral-fl', name: 'Cape Coral', state: 'FL', type: 'city', latitude: 26.5629, longitude: -81.9495 },
  { id: 'pembroke-pines-fl', name: 'Pembroke Pines', state: 'FL', type: 'city', latitude: 26.007, longitude: -80.2962 },
  { id: 'hollywood-fl', name: 'Hollywood', state: 'FL', type: 'city', latitude: 26.0112, longitude: -80.1495 },
  { id: 'gainesville-fl', name: 'Gainesville', state: 'FL', type: 'city', latitude: 29.6516, longitude: -82.3248 },
  { id: 'miramar-fl', name: 'Miramar', state: 'FL', type: 'city', latitude: 25.9873, longitude: -80.2322 },
  { id: 'coral-springs-fl', name: 'Coral Springs', state: 'FL', type: 'city', latitude: 26.271, longitude: -80.2706 },
  { id: 'clearwater-fl', name: 'Clearwater', state: 'FL', type: 'city', latitude: 27.9659, longitude: -82.8001 },
  { id: 'brandon-fl', name: 'Brandon', state: 'FL', type: 'city', latitude: 27.9378, longitude: -82.2859 },
  { id: 'palm-bay-fl', name: 'Palm Bay', state: 'FL', type: 'city', latitude: 28.0345, longitude: -80.5887 },
  { id: 'west-palm-beach-fl', name: 'West Palm Beach', state: 'FL', type: 'city', latitude: 26.7153, longitude: -80.0534 },
  { id: 'pompano-beach-fl', name: 'Pompano Beach', state: 'FL', type: 'city', latitude: 26.2379, longitude: -80.1248 },
  { id: 'lakeland-fl', name: 'Lakeland', state: 'FL', type: 'city', latitude: 28.0395, longitude: -81.9498 },
  { id: 'davie-fl', name: 'Davie', state: 'FL', type: 'city', latitude: 26.0765, longitude: -80.2522 },
  { id: 'miami-gardens-fl', name: 'Miami Gardens', state: 'FL', type: 'city', latitude: 25.9421, longitude: -80.2456 },
  { id: 'sunrise-fl', name: 'Sunrise', state: 'FL', type: 'city', latitude: 26.1669, longitude: -80.2567 },
  { id: 'plantation-fl', name: 'Plantation', state: 'FL', type: 'city', latitude: 26.1267, longitude: -80.2331 },
  { id: 'boca-raton-fl', name: 'Boca Raton', state: 'FL', type: 'city', latitude: 26.3683, longitude: -80.1289 },
  { id: 'deltona-fl', name: 'Deltona', state: 'FL', type: 'city', latitude: 28.9005, longitude: -81.2637 },
  { id: 'palm-coast-fl', name: 'Palm Coast', state: 'FL', type: 'city', latitude: 29.5845, longitude: -81.2078 },
  { id: 'largo-fl', name: 'Largo', state: 'FL', type: 'city', latitude: 27.9095, longitude: -82.7873 },
  { id: 'melbourne-fl', name: 'Melbourne', state: 'FL', type: 'city', latitude: 28.0836, longitude: -80.6081 },
  
  // Additional cities for better search coverage
  { id: 'daytona-beach-fl', name: 'Daytona Beach', state: 'FL', type: 'city', latitude: 29.2108, longitude: -81.0228 },
  { id: 'fort-myers-fl', name: 'Fort Myers', state: 'FL', type: 'city', latitude: 26.6406, longitude: -81.8723 },
  { id: 'pensacola-fl', name: 'Pensacola', state: 'FL', type: 'city', latitude: 30.4213, longitude: -87.2169 },
  { id: 'sarasota-fl', name: 'Sarasota', state: 'FL', type: 'city', latitude: 27.3364, longitude: -82.5307 },
  { id: 'kissimmee-fl', name: 'Kissimmee', state: 'FL', type: 'city', latitude: 28.2920, longitude: -81.4076 },
  { id: 'naples-fl', name: 'Naples', state: 'FL', type: 'city', latitude: 26.1420, longitude: -81.7948 },
  { id: 'ocala-fl', name: 'Ocala', state: 'FL', type: 'city', latitude: 29.1872, longitude: -82.1401 },
  { id: 'key-west-fl', name: 'Key West', state: 'FL', type: 'city', latitude: 24.5551, longitude: -81.7800 },
  { id: 'panama-city-fl', name: 'Panama City', state: 'FL', type: 'city', latitude: 30.1588, longitude: -85.6602 },
  { id: 'fort-pierce-fl', name: 'Fort Pierce', state: 'FL', type: 'city', latitude: 27.4467, longitude: -80.3256 },
  
  // State
  { id: 'florida', name: 'Florida', state: 'FL', type: 'state', latitude: 27.7663, longitude: -81.6868 },
]

// Location search function
export function searchLocations(query: string, limit: number = 3): Location[] {
  if (!query.trim()) return []
  
  const lowercaseQuery = query.toLowerCase()
  
  return sampleLocations
    .filter(location => {
      const nameMatch = location.name.toLowerCase().includes(lowercaseQuery)
      const fullNameMatch = `${location.name}, ${location.state}`.toLowerCase().includes(lowercaseQuery)
      return nameMatch || fullNameMatch
    })
    .sort((a, b) => a.name.localeCompare(b.name)) // Sort A-Z
    .slice(0, limit) // Limit to top 3 results
}