import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { type FilterOptions } from '@/components/screens/FiltersScreen'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Calculate the distance between two points using the Haversine formula
 * @param lat1 Latitude of first point
 * @param lon1 Longitude of first point  
 * @param lat2 Latitude of second point
 * @param lon2 Longitude of second point
 * @returns Distance in miles
 */
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3959 // Earth's radius in miles
  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI/180)
}

/**
 * Format distance for display
 * @param distance Distance in miles
 * @returns Formatted string
 */
export function formatDistance(distance: number): string {
  if (distance < 0.1) {
    return `${Math.round(distance * 5280)} ft`
  } else if (distance < 1) {
    return `${(distance).toFixed(1)} mi`
  } else {
    return `${Math.round(distance)} mi`
  }
}

/**
 * Count the number of active filters
 * @param filters FilterOptions object
 * @returns Number of active filters
 */
export function countActiveFilters(filters: FilterOptions): number {
  let count = 0
  
  // Count array filters
  count += filters.activities.length
  count += filters.amenities.length
  count += filters.designations.length
  count += filters.poiTypes.length
  count += filters.accessibility.length
  
  // Count rating filter
  if (filters.rating !== null) count++
  
  // Count travel filter
  if (filters.travel?.enabled) count++
  
  // Count boolean filters
  if (filters.other.petFriendly) count++
  if (filters.other.freeEntry) count++
  if (filters.other.familyFriendly) count++
  if (filters.other.favorites) count++
  if (filters.other.undiscovered) count++
  if (filters.other.discovered) count++
  if (filters.other.saved) count++
  if (filters.other.savedAndDiscovered) count++
  
  return count
}

/**
 * Check if any filters are active
 * @param filters FilterOptions object
 * @returns Boolean indicating if filters are active
 */
export function hasActiveFilters(filters: FilterOptions): boolean {
  return countActiveFilters(filters) > 0
}

/**
 * Get location name from coordinates
 * Simple implementation that approximates major Florida cities
 * @param latitude Latitude coordinate
 * @param longitude Longitude coordinate
 * @returns Location name string
 */
export function getLocationName(latitude: number, longitude: number): string {
  // Florida cities with approximate coordinates
  const cities = [
    { name: 'Jacksonville', lat: 30.3322, lng: -81.6557, radius: 0.5 },
    { name: 'Miami', lat: 25.7617, lng: -80.1918, radius: 0.5 },
    { name: 'Tampa', lat: 27.9506, lng: -82.4572, radius: 0.4 },
    { name: 'Orlando', lat: 28.5383, lng: -81.3792, radius: 0.4 },
    { name: 'St. Petersburg', lat: 27.7676, lng: -82.6403, radius: 0.3 },
    { name: 'Tallahassee', lat: 30.4518, lng: -84.2807, radius: 0.3 },
    { name: 'Gainesville', lat: 29.6516, lng: -82.3248, radius: 0.3 },
    { name: 'Fort Lauderdale', lat: 26.1224, lng: -80.1373, radius: 0.3 },
    { name: 'Pensacola', lat: 30.4213, lng: -87.2169, radius: 0.3 },
    { name: 'Sarasota', lat: 27.3364, lng: -82.5307, radius: 0.2 },
    { name: 'Naples', lat: 26.1420, lng: -81.7948, radius: 0.2 },
    { name: 'Key West', lat: 24.5551, lng: -81.7800, radius: 0.2 }
  ]

  // Find the closest city within radius
  for (const city of cities) {
    const distance = Math.sqrt(
      Math.pow(latitude - city.lat, 2) + Math.pow(longitude - city.lng, 2)
    )
    if (distance <= city.radius) {
      return city.name
    }
  }

  // If no city match, determine general region
  if (latitude > 29.5) {
    return 'North Florida'
  } else if (latitude > 27.5) {
    return 'Central Florida'
  } else if (latitude > 25.5) {
    return 'South Florida'
  } else {
    return 'Florida Keys'
  }
}
