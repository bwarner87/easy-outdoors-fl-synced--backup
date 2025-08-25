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
  
  // Count boolean filters (excluding places and pois which are defaulted to true)
  if (filters.other.petFriendly) count++
  if (filters.other.freeEntry) count++
  if (filters.other.familyFriendly) count++
  if (filters.other.favorites) count++
  if (!filters.other.places) count++ // Count if places are hidden
  if (!filters.other.pois) count++ // Count if POIs are hidden
  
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
