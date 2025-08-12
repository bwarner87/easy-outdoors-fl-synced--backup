// Sample data for Easy Outdoors FL

export interface Place {
  id: string
  name: string
  type: string
  description: string
  difficulty: 'easy' | 'moderate' | 'difficult'
  distance?: number
  rating: number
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
}

export const samplePlaces: Place[] = [
  {
    id: '1',
    name: 'Ichetucknee Springs State Park',
    type: 'spring',
    description: 'Crystal clear spring with tubing and swimming opportunities in pristine natural setting.',
    difficulty: 'easy',
    distance: 12,
    rating: 4.8,
    activities: ['swimming', 'tubing', 'photography', 'hiking'],
    lat: 29.9833,
    lon: -82.7667,
    amenities: ['restrooms', 'parking', 'picnic areas', 'rentals'],
    hours: '8:00 AM - 8:00 PM',
    fees: '$6 per vehicle',
    regulations: ['No glass containers', 'No pets in springs', 'Stay on marked trails'],
    reason: 'Perfect for your love of swimming and photography'
  },
  {
    id: '2',
    name: 'Paynes Prairie Preserve State Park',
    type: 'preserve',
    description: 'Vast savanna with incredible wildlife viewing including wild horses, bison, and over 270 bird species.',
    difficulty: 'easy',
    distance: 8,
    rating: 4.6,
    activities: ['birding', 'hiking', 'photography', 'wildlife viewing'],
    lat: 29.5833,
    lon: -82.3167,
    amenities: ['visitor center', 'trails', 'observation tower', 'parking'],
    hours: '8:00 AM - sunset',
    fees: '$4 per vehicle',
    regulations: ['Stay on designated trails', 'No feeding wildlife', 'Leashed pets only'],
    reason: 'Excellent birding matches your interests'
  },
  {
    id: '3',
    name: 'Devil\'s Den',
    type: 'cave',
    description: 'Underground spring inside a dry cave, perfect for snorkeling and cave diving in crystal clear water.',
    difficulty: 'moderate',
    distance: 45,
    rating: 4.7,
    activities: ['snorkeling', 'diving', 'photography', 'cave exploration'],
    lat: 29.4833,
    lon: -82.4667,
    amenities: ['equipment rental', 'changing rooms', 'parking', 'snack bar'],
    hours: '8:00 AM - 5:00 PM',
    fees: '$15-30 depending on activity',
    regulations: ['Certification required for scuba', 'No children under 6', 'Safety briefing required'],
    reason: 'Unique photography opportunities underground'
  },
  {
    id: '4',
    name: 'Blue Spring State Park',
    type: 'spring',
    description: 'Famous manatee sanctuary with boardwalk viewing and crystal spring swimming area.',
    difficulty: 'easy',
    distance: 35,
    rating: 4.9,
    activities: ['manatee viewing', 'swimming', 'hiking', 'photography'],
    lat: 28.9167,
    lon: -81.3333,
    amenities: ['boardwalk', 'swimming area', 'trails', 'visitor center'],
    hours: '8:00 AM - sunset',
    fees: '$6 per vehicle',
    regulations: ['No swimming during manatee season', 'Quiet observation required', 'No flash photography of manatees'],
    reason: 'Amazing wildlife photography with manatees'
  },
  {
    id: '5',
    name: 'Rainbow Springs State Park',
    type: 'spring',
    description: 'One of Florida\'s largest springs with swimming, kayaking, and beautiful rainbow-colored reflections.',
    difficulty: 'easy',
    distance: 25,
    rating: 4.7,
    activities: ['swimming', 'kayaking', 'tubing', 'hiking'],
    lat: 29.1000,
    lon: -82.4333,
    amenities: ['swimming area', 'kayak launch', 'trails', 'concessions'],
    hours: '8:00 AM - sunset',
    fees: '$6 per vehicle',
    regulations: ['No glass in swimming area', 'Leashed pets only', 'No diving'],
    reason: 'Perfect for easy hiking and water activities'
  },
  {
    id: '6',
    name: 'Ginnie Springs',
    type: 'spring',
    description: 'Popular spring complex with multiple springs, excellent for swimming, snorkeling, and cave diving.',
    difficulty: 'easy',
    distance: 18,
    rating: 4.5,
    activities: ['swimming', 'snorkeling', 'diving', 'camping'],
    lat: 29.8333,
    lon: -82.7000,
    amenities: ['camping', 'equipment rental', 'food service', 'parking'],
    hours: '8:00 AM - 8:00 PM',
    fees: '$15-25 per person',
    regulations: ['ID required', 'No alcohol', 'Proper dive certification required'],
    reason: 'Great for underwater photography'
  }
]

export function getRecommendations(preferences: any): Place[] {
  return samplePlaces
    .filter(place => 
      place.activities.some(activity => preferences.activities.includes(activity)) &&
      (!place.distance || place.distance <= preferences.distance)
    )
    .map(place => ({
      ...place,
      reason: generateReasonText(place, preferences),
      calculatedDistance: place.distance
    }))
    .sort((a, b) => b.rating - a.rating)
}

export function getNearbyPlaces(): Place[] {
  return samplePlaces
    .filter(place => place.distance && place.distance <= 30)
    .map(place => ({
      ...place,
      calculatedDistance: place.distance
    }))
    .sort((a, b) => (a.distance || 0) - (b.distance || 0))
}

export function searchPlaces(query: string): Place[] {
  const lowercaseQuery = query.toLowerCase()
  return samplePlaces.filter(place => 
    place.name.toLowerCase().includes(lowercaseQuery) ||
    place.description.toLowerCase().includes(lowercaseQuery) ||
    place.activities.some(activity => activity.toLowerCase().includes(lowercaseQuery)) ||
    place.type.toLowerCase().includes(lowercaseQuery)
  )
}

function generateReasonText(place: Place, preferences: any): string {
  const matchingActivities = place.activities.filter(activity => 
    preferences.activities.includes(activity)
  )
  
  if (matchingActivities.length > 0) {
    return `Perfect for your love of ${matchingActivities.join(' and ')}`
  }
  
  if (place.difficulty === preferences.difficulty) {
    return `Matches your preferred ${preferences.difficulty} difficulty level`
  }
  
  if (place.distance && place.distance <= preferences.distance) {
    return `Within your preferred ${preferences.distance} mile radius`
  }
  
  return 'Highly rated destination in your area'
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