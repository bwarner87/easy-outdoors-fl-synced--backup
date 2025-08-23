# Map Performance Optimizations

## Issues Identified
1. **Excessive geolocation requests**: The useGeolocation hook was triggering multiple simultaneous location requests
2. **Inefficient location caching**: Location data wasn't being properly cached and reused
3. **Unnecessary re-renders**: Map components were re-rendering on every state change
4. **Permission prompt loops**: Location permission prompts were showing repeatedly

## Optimizations Implemented

### 1. Geolocation Hook Optimizations
- **Reduced location accuracy**: Changed `enableHighAccuracy` from `true` to `false` for faster response
- **Shorter timeout**: Reduced timeout from 10s to 5s to prevent long delays
- **Extended caching**: Increased cache time from 1 minute to 5 minutes
- **Request deduplication**: Added checks to prevent multiple simultaneous location requests
- **Better state management**: Improved initial state calculation to use cached data immediately

### 2. SearchMapView Performance
- **Memoized calculations**: Used `useMemo` for expensive cluster calculations and user location
- **Callback optimization**: Converted event handlers to `useCallback` to prevent unnecessary re-renders
- **Reduced dependencies**: Minimized effect dependencies to prevent excessive cluster recalculations
- **Stable location marker**: Only render user location marker when location is stable (not loading)

### 3. Permission Management
- **Session-based prompting**: Location prompts now respect session state and don't re-appear
- **Smarter prompt triggers**: Only show location prompt when actually needed (switching to map view without permission)
- **Better caching logic**: Use cached location data when available instead of re-requesting

### 4. Map Configuration
- **Zoom limits**: Added `maxZoom: 18` and `minZoom: 6` to prevent excessive detail loading
- **Attribution removal**: Disabled attribution control to reduce DOM overhead
- **Efficient clustering**: Optimized cluster calculations to only run when viewport or data changes

### 5. Code Cleanup
- **Removed unused components**: Deleted `Map.tsx` and `SimpleMap.tsx` that were no longer used
- **Import cleanup**: Removed commented imports and unused code

## Expected Performance Improvements
1. **Faster initial map load**: Reduced location request timeout and better caching
2. **Smoother interactions**: Memoized callbacks and reduced re-renders
3. **No duplicate permission prompts**: Session-based prompt management
4. **Better responsiveness**: Optimized clustering and marker rendering
5. **Reduced API calls**: Extended location caching and request deduplication

## Technical Details
- Location requests now timeout in 5 seconds instead of 10
- Location data cached for 5 minutes instead of 1 minute
- Map zoom limited to reasonable bounds (6-18)
- User location marker only renders when stable
- Cluster calculations only run when necessary
- Event handlers memoized to prevent prop drilling re-renders