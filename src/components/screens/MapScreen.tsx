import { useState, useEffect, useRef, useCallback } from 'react'
import maplibregl from 'maplibre-gl'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  MapPin, 
  Navigation, 
  Crosshair,
  Info,
  Star,
  Navigation as DirectionsIcon,
  X,
  TreeEvergreen,
  Circle
} from '@phosphor-icons/react'
import { samplePlaces, getAllPOIs, getTaxonomyById, getDesignationNames, type Place, type POI } from '@/lib/data'
import { useGeolocation } from '@/hooks/useGeolocation'
import { calculateDistance, formatDistance } from '@/lib/utils'

interface MapScreenProps {}

export default function MapScreen({}: MapScreenProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)
  const popup = useRef<maplibregl.Popup | null>(null)
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null)
  const [mapView, setMapView] = useState<'map' | 'list'>('map')
  const [centerTrigger, setCenterTrigger] = useState(0)
  const [mapError, setMapError] = useState<string | null>(null)
  const [showPOIs, setShowPOIs] = useState(true)
  const [mapLoaded, setMapLoaded] = useState(false)
  const markersRef = useRef<maplibregl.Marker[]>([])
  
  const { location: userLocation, error: locationError, refreshLocation } = useGeolocation()

  // Get POIs data
  const allPOIs = getAllPOIs()

  // Default center of Florida
  const floridaCenter: [number, number] = [27.6648, -81.5158]
  const mapCenter = userLocation || floridaCenter

  // Calculate distances from user location
  const placesWithDistance = userLocation ? samplePlaces.map(place => ({
    ...place,
    calculatedDistance: calculateDistance(userLocation[0], userLocation[1], place.lat, place.lon)
  })) : samplePlaces

  const poisWithDistance = userLocation ? allPOIs.map(poi => ({
    ...poi,
    calculatedDistance: calculateDistance(userLocation[0], userLocation[1], poi.lat, poi.lon)
  })) : allPOIs

  // Clustering configuration
  const CLUSTER_RADIUS = 50 // pixels
  const MIN_CLUSTER_SIZE = 2

  // Helper function to calculate distance between two points in pixels
  const getPixelDistance = (point1: maplibregl.LngLat, point2: maplibregl.LngLat): number => {
    if (!map.current) return 0
    const p1 = map.current.project(point1)
    const p2 = map.current.project(point2)
    return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2))
  }

  // Function to cluster POIs based on current zoom level
  const clusterPOIs = (pois: typeof poisWithDistance): Array<{
    type: 'cluster' | 'poi'
    pois: typeof poisWithDistance
    center: { lat: number, lon: number }
    id: string
  }> => {
    if (!map.current) return []
    
    const zoom = map.current.getZoom()
    if (zoom >= 12) {
      // At high zoom, show individual POIs
      return pois.map(poi => ({
        type: 'poi' as const,
        pois: [poi],
        center: { lat: poi.lat, lon: poi.lon },
        id: poi.id
      }))
    }

    const clusters: Array<{
      type: 'cluster'
      pois: typeof poisWithDistance
      center: { lat: number, lon: number }
      id: string
    }> = []
    const unclustered = [...pois]

    while (unclustered.length > 0) {
      const current = unclustered.shift()!
      const currentPoint = new maplibregl.LngLat(current.lon, current.lat)
      const cluster = [current]
      
      // Find nearby POIs to cluster
      for (let i = unclustered.length - 1; i >= 0; i--) {
        const other = unclustered[i]
        const otherPoint = new maplibregl.LngLat(other.lon, other.lat)
        
        if (getPixelDistance(currentPoint, otherPoint) < CLUSTER_RADIUS) {
          cluster.push(other)
          unclustered.splice(i, 1)
        }
      }

      if (cluster.length >= MIN_CLUSTER_SIZE) {
        // Create cluster
        const centerLat = cluster.reduce((sum, poi) => sum + poi.lat, 0) / cluster.length
        const centerLon = cluster.reduce((sum, poi) => sum + poi.lon, 0) / cluster.length
        
        clusters.push({
          type: 'cluster',
          pois: cluster,
          center: { lat: centerLat, lon: centerLon },
          id: `cluster-${cluster.map(p => p.id).join('-')}`
        })
      } else {
        // Single POI
        clusters.push({
          type: 'cluster',
          pois: cluster,
          center: { lat: current.lat, lon: current.lon },
          id: current.id
        })
      }
    }

    return clusters
  }

  // Function to show place popup
  const showPlacePopup = useCallback((place: Place) => {
    if (!map.current) return

    // Close existing popup
    if (popup.current) {
      popup.current.remove()
    }

    const designationText = place.designations && place.designations.length > 0 
      ? getDesignationNames(place.designations).join(', ')
      : 'Unknown'

    const popupContent = document.createElement('div')
    popupContent.className = 'p-3 min-w-72'
    popupContent.innerHTML = `
      <h3 class="font-semibold text-sm mb-1">${place.name}</h3>
      <div class="mb-2">
        <span class="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10">${designationText}</span>
      </div>
      <p class="text-xs text-gray-600 mb-3 line-clamp-2">${place.description}</p>
      <div class="flex gap-2">
        <button class="view-details-btn inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-slate-900 text-slate-50 hover:bg-slate-900/90 h-8 px-2 text-xs">
          View Details
        </button>
        <button class="directions-btn inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-slate-200 bg-white hover:bg-slate-100 hover:text-slate-900 h-8 px-2 text-xs">
          Directions
        </button>
      </div>
    `

    // Add event listeners
    const directionsBtn = popupContent.querySelector('.directions-btn')
    if (directionsBtn) {
      directionsBtn.addEventListener('click', () => handleGetDirections(place))
    }

    popup.current = new maplibregl.Popup({ closeOnClick: true })
      .setLngLat([place.lon, place.lat])
      .setDOMContent(popupContent)
      .addTo(map.current)

    setSelectedPlace(place)
    setSelectedPOI(null)
  }, [])

  // Function to show cluster popup
  const showClusterPopup = useCallback((cluster: { pois: typeof poisWithDistance, center: { lat: number, lon: number } }) => {
    if (!map.current) return

    // Close existing popup
    if (popup.current) {
      popup.current.remove()
    }

    const poisList = cluster.pois.map(poi => {
      const taxonomyBadges = poi.taxonomies.map(taxonomyId => {
        const taxonomy = getTaxonomyById(taxonomyId)
        return taxonomy ? taxonomy.name : ''
      }).filter(Boolean).join(', ')

      return `
        <div class="border-b border-gray-100 pb-2 mb-2 last:border-b-0 last:pb-0 last:mb-0">
          <h4 class="font-medium text-sm">${poi.name}</h4>
          <p class="text-xs text-gray-600 mb-1">${taxonomyBadges}</p>
          <p class="text-xs text-gray-500 line-clamp-1">${poi.description}</p>
        </div>
      `
    }).join('')

    const popupContent = document.createElement('div')
    popupContent.className = 'p-3 min-w-72 max-h-60 overflow-y-auto'
    popupContent.innerHTML = `
      <h3 class="font-semibold text-sm mb-3">${cluster.pois.length} Points of Interest</h3>
      <div class="space-y-2 mb-3">
        ${poisList}
      </div>
      <button class="zoom-to-cluster-btn inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-slate-900 text-slate-50 hover:bg-slate-900/90 h-8 px-3 text-xs w-full">
        Zoom to View All
      </button>
    `

    // Add event listener for zoom button
    const zoomBtn = popupContent.querySelector('.zoom-to-cluster-btn')
    if (zoomBtn) {
      zoomBtn.addEventListener('click', () => {
        if (map.current) {
          // Calculate bounds for all POIs in cluster
          const bounds = new maplibregl.LngLatBounds()
          cluster.pois.forEach(poi => {
            bounds.extend([poi.lon, poi.lat])
          })
          
          // Calculate appropriate zoom level based on number of POIs
          let targetZoom = 15
          if (cluster.pois.length <= 3) {
            targetZoom = 16
          } else if (cluster.pois.length <= 5) {
            targetZoom = 15
          } else {
            targetZoom = 14
          }
          
          map.current.fitBounds(bounds, { 
            padding: 80,
            maxZoom: targetZoom
          })
          
          if (popup.current) {
            popup.current.remove()
          }
        }
      })
    }

    popup.current = new maplibregl.Popup({ closeOnClick: true })
      .setLngLat([cluster.center.lon, cluster.center.lat])
      .setDOMContent(popupContent)
      .addTo(map.current)
  }, [])
  const showPOIPopup = useCallback((poi: POI) => {
    if (!map.current) return

    // Close existing popup
    if (popup.current) {
      popup.current.remove()
    }

    const taxonomyBadges = poi.taxonomies.map(taxonomyId => {
      const taxonomy = getTaxonomyById(taxonomyId)
      return taxonomy ? `<span class="inline-flex items-center rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-600">${taxonomy.name}</span>` : ''
    }).join(' ')

    const popupContent = document.createElement('div')
    popupContent.className = 'p-3 min-w-72'
    popupContent.innerHTML = `
      <h3 class="font-semibold text-sm mb-1">${poi.name}</h3>
      <div class="flex flex-wrap gap-1 mb-2">
        ${taxonomyBadges}
      </div>
      <p class="text-xs text-gray-600 mb-3 line-clamp-2">${poi.description}</p>
      <div class="flex gap-2">
        <button class="view-details-btn inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-slate-900 text-slate-50 hover:bg-slate-900/90 h-8 px-2 text-xs">
          View Details
        </button>
        <button class="directions-btn inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-gray-200 bg-white hover:bg-gray-100 hover:text-gray-900 h-8 px-2 text-xs">
          Directions
        </button>
      </div>
    `

    // Add event listeners
    const directionsBtn = popupContent.querySelector('.directions-btn')
    if (directionsBtn) {
      directionsBtn.addEventListener('click', () => handleGetDirections(poi))
    }

    popup.current = new maplibregl.Popup({ closeOnClick: true })
      .setLngLat([poi.lon, poi.lat])
      .setDOMContent(popupContent)
      .addTo(map.current)

    setSelectedPOI(poi)
    setSelectedPlace(null)
  }, [])

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return

    console.log('Initializing map container:', mapContainer.current)
    console.log('Container dimensions:', mapContainer.current.offsetWidth, mapContainer.current.offsetHeight)

    // Add a small delay to ensure the container has proper dimensions
    const initializeMap = () => {
      try {
        console.log('Container ref:', mapContainer.current)
        console.log('Container client dimensions:', mapContainer.current?.clientWidth, mapContainer.current?.clientHeight)
        console.log('Container offset dimensions:', mapContainer.current?.offsetWidth, mapContainer.current?.offsetHeight)
        
        // Ensure the container has dimensions before initializing
        if (!mapContainer.current || mapContainer.current.offsetWidth === 0 || mapContainer.current.offsetHeight === 0) {
          console.log('Container not ready, retrying...')
          setTimeout(initializeMap, 100)
          return
        }
        
        map.current = new maplibregl.Map({
          container: mapContainer.current!,
          style: {
            version: 8,
            sources: {
              'raster-tiles': {
                type: 'raster',
                tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
                tileSize: 256,
                attribution: '© OpenStreetMap contributors'
              }
            },
            layers: [
              {
                id: 'simple-tiles',
                type: 'raster',
                source: 'raster-tiles',
                minzoom: 0,
                maxzoom: 22
              }
            ]
          },
          center: [-81.5158, 27.6648],
          zoom: 8,
          attributionControl: false
        })

        console.log('Map instance created:', map.current)

        map.current.addControl(new maplibregl.NavigationControl(), 'bottom-right')

        map.current.on('load', () => {
          console.log('Map loaded successfully')
          setMapLoaded(true)
          // Trigger resize to ensure map renders properly
          if (map.current) {
            console.log('Triggering map resize')
            map.current.resize()
          }
        })

        map.current.on('error', (error) => {
          console.error('Map error:', error)
          setMapError('Failed to load map')
        })

        map.current.on('click', () => {
          if (popup.current) {
            popup.current.remove()
            popup.current = null
          }
          setSelectedPlace(null)
          setSelectedPOI(null)
        })

      } catch (error) {
        console.error('Map initialization error:', error)
        setMapError('Failed to initialize map')
      }
    }

    // Delay initialization to ensure container has proper size
    const timeoutId = setTimeout(initializeMap, 200)

    return () => {
      clearTimeout(timeoutId)
      if (popup.current) {
        popup.current.remove()
        popup.current = null
      }
      clearMarkers()
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [])

  // Clear existing markers function
  const clearMarkers = () => {
    markersRef.current.forEach(marker => marker.remove())
    markersRef.current = []
  }

  // Add markers when map is loaded
  useEffect(() => {
    if (!map.current || !mapLoaded) return

    clearMarkers()

    // Add place markers
    placesWithDistance.forEach((place) => {
      const markerEl = document.createElement('div')
      markerEl.className = 'map-marker'
      
      // Create SVG element
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      svg.setAttribute('width', '24')
      svg.setAttribute('height', '24')
      svg.setAttribute('viewBox', '0 0 24 24')
      svg.style.cursor = 'pointer'
      
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      path.setAttribute('d', 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z')
      path.setAttribute('fill', '#036939')
      path.setAttribute('stroke', 'white')
      path.setAttribute('stroke-width', '2')
      
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      circle.setAttribute('cx', '12')
      circle.setAttribute('cy', '9')
      circle.setAttribute('r', '2.5')
      circle.setAttribute('fill', 'white')
      
      svg.appendChild(path)
      svg.appendChild(circle)
      markerEl.appendChild(svg)

      markerEl.addEventListener('click', (e) => {
        e.stopPropagation()
        showPlacePopup(place)
      })

      const marker = new maplibregl.Marker(markerEl)
        .setLngLat([place.lon, place.lat])
        .addTo(map.current!)
      
      markersRef.current.push(marker)
    })

    // Add POI markers or clusters
    if (showPOIs) {
      const clusters = clusterPOIs(poisWithDistance)
      
      clusters.forEach((cluster) => {
        if (cluster.pois.length === 1) {
          // Single POI
          const poi = cluster.pois[0]
          const markerEl = document.createElement('div')
          markerEl.className = 'map-marker'
          
          // Create SVG element
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
          svg.setAttribute('width', '16')
          svg.setAttribute('height', '16')
          svg.setAttribute('viewBox', '0 0 16 16')
          svg.style.cursor = 'pointer'
          
          const circle1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
          circle1.setAttribute('cx', '8')
          circle1.setAttribute('cy', '8')
          circle1.setAttribute('r', '7')
          circle1.setAttribute('fill', '#66C800')
          circle1.setAttribute('stroke', 'white')
          circle1.setAttribute('stroke-width', '2')
          
          const circle2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
          circle2.setAttribute('cx', '8')
          circle2.setAttribute('cy', '8')
          circle2.setAttribute('r', '3')
          circle2.setAttribute('fill', 'white')
          
          svg.appendChild(circle1)
          svg.appendChild(circle2)
          markerEl.appendChild(svg)

          markerEl.addEventListener('click', (e) => {
            e.stopPropagation()
            showPOIPopup(poi)
          })

          const marker = new maplibregl.Marker(markerEl)
            .setLngLat([poi.lon, poi.lat])
            .addTo(map.current!)
          
          markersRef.current.push(marker)
        } else {
          // Cluster marker
          const markerEl = document.createElement('div')
          markerEl.className = 'map-marker'
          
          // Create SVG element
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
          svg.setAttribute('width', '24')
          svg.setAttribute('height', '24')
          svg.setAttribute('viewBox', '0 0 24 24')
          svg.style.cursor = 'pointer'
          
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
          path.setAttribute('d', 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z')
          path.setAttribute('fill', '#353535')
          path.setAttribute('stroke', 'white')
          path.setAttribute('stroke-width', '2')
          
          const text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
          text.setAttribute('x', '12')
          text.setAttribute('y', '12')
          text.setAttribute('text-anchor', 'middle')
          text.setAttribute('fill', 'white')
          text.setAttribute('font-family', 'Arial, sans-serif')
          text.setAttribute('font-weight', 'bold')
          text.setAttribute('font-size', '7')
          text.textContent = cluster.pois.length.toString()
          
          svg.appendChild(path)
          svg.appendChild(text)
          markerEl.appendChild(svg)

          markerEl.addEventListener('click', (e) => {
            e.stopPropagation()
            showClusterPopup(cluster)
          })

          const marker = new maplibregl.Marker(markerEl)
            .setLngLat([cluster.center.lon, cluster.center.lat])
            .addTo(map.current!)
          
          markersRef.current.push(marker)
        }
      })
    }

    // Add user location marker
    if (userLocation) {
      const userMarkerEl = document.createElement('div')
      
      // Create SVG element
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      svg.setAttribute('width', '20')
      svg.setAttribute('height', '20')
      svg.setAttribute('viewBox', '0 0 20 20')
      svg.style.animation = 'pulse 2s infinite'
      
      const circle1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      circle1.setAttribute('cx', '10')
      circle1.setAttribute('cy', '10')
      circle1.setAttribute('r', '8')
      circle1.setAttribute('fill', '#036939')
      circle1.setAttribute('stroke', 'white')
      circle1.setAttribute('stroke-width', '3')
      
      const circle2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      circle2.setAttribute('cx', '10')
      circle2.setAttribute('cy', '10')
      circle2.setAttribute('r', '3')
      circle2.setAttribute('fill', 'white')
      
      svg.appendChild(circle1)
      svg.appendChild(circle2)
      userMarkerEl.appendChild(svg)

      const userMarker = new maplibregl.Marker(userMarkerEl)
        .setLngLat([userLocation[1], userLocation[0]])
        .addTo(map.current!)
      
      markersRef.current.push(userMarker)
    }
  }, [mapLoaded, placesWithDistance, poisWithDistance, showPOIs, userLocation, showPlacePopup, showPOIPopup, showClusterPopup])

  // Re-cluster on zoom change
  useEffect(() => {
    if (!map.current || !mapLoaded) return

    const handleZoomEnd = () => {
      // Re-render markers when zoom changes to update clustering
      if (showPOIs) {
        clearMarkers()
        
        // Re-add place markers
        placesWithDistance.forEach((place) => {
          const markerEl = document.createElement('div')
          markerEl.className = 'map-marker'
          
          // Create SVG element
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
          svg.setAttribute('width', '24')
          svg.setAttribute('height', '24')
          svg.setAttribute('viewBox', '0 0 24 24')
          svg.style.cursor = 'pointer'
          
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
          path.setAttribute('d', 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z')
          path.setAttribute('fill', '#036939')
          path.setAttribute('stroke', 'white')
          path.setAttribute('stroke-width', '2')
          
          const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
          circle.setAttribute('cx', '12')
          circle.setAttribute('cy', '9')
          circle.setAttribute('r', '2.5')
          circle.setAttribute('fill', 'white')
          
          svg.appendChild(path)
          svg.appendChild(circle)
          markerEl.appendChild(svg)

          markerEl.addEventListener('click', (e) => {
            e.stopPropagation()
            showPlacePopup(place)
          })

          const marker = new maplibregl.Marker(markerEl)
            .setLngLat([place.lon, place.lat])
            .addTo(map.current!)
          
          markersRef.current.push(marker)
        })

        // Re-add POI clusters
        const clusters = clusterPOIs(poisWithDistance)
        
        clusters.forEach((cluster) => {
          if (cluster.pois.length === 1) {
            // Single POI
            const poi = cluster.pois[0]
            const markerEl = document.createElement('div')
            markerEl.className = 'map-marker'
            
            // Create SVG element
            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
            svg.setAttribute('width', '16')
            svg.setAttribute('height', '16')
            svg.setAttribute('viewBox', '0 0 16 16')
            svg.style.cursor = 'pointer'
            
            const circle1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
            circle1.setAttribute('cx', '8')
            circle1.setAttribute('cy', '8')
            circle1.setAttribute('r', '7')
            circle1.setAttribute('fill', '#66C800')
            circle1.setAttribute('stroke', 'white')
            circle1.setAttribute('stroke-width', '2')
            
            const circle2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
            circle2.setAttribute('cx', '8')
            circle2.setAttribute('cy', '8')
            circle2.setAttribute('r', '3')
            circle2.setAttribute('fill', 'white')
            
            svg.appendChild(circle1)
            svg.appendChild(circle2)
            markerEl.appendChild(svg)

            markerEl.addEventListener('click', (e) => {
              e.stopPropagation()
              showPOIPopup(poi)
            })

            const marker = new maplibregl.Marker(markerEl)
              .setLngLat([poi.lon, poi.lat])
              .addTo(map.current!)
            
            markersRef.current.push(marker)
          } else {
            // Cluster marker
            const markerEl = document.createElement('div')
            markerEl.className = 'map-marker'
            
            // Create SVG element
            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
            svg.setAttribute('width', '24')
            svg.setAttribute('height', '24')
            svg.setAttribute('viewBox', '0 0 24 24')
            svg.style.cursor = 'pointer'
            
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
            path.setAttribute('d', 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z')
            path.setAttribute('fill', '#353535')
            path.setAttribute('stroke', 'white')
            path.setAttribute('stroke-width', '2')
            
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
            text.setAttribute('x', '12')
            text.setAttribute('y', '12')
            text.setAttribute('text-anchor', 'middle')
            text.setAttribute('fill', 'white')
            text.setAttribute('font-family', 'Arial, sans-serif')
            text.setAttribute('font-weight', 'bold')
            text.setAttribute('font-size', '7')
            text.textContent = cluster.pois.length.toString()
            
            svg.appendChild(path)
            svg.appendChild(text)
            markerEl.appendChild(svg)

            markerEl.addEventListener('click', (e) => {
              e.stopPropagation()
              showClusterPopup(cluster)
            })

            const marker = new maplibregl.Marker(markerEl)
              .setLngLat([cluster.center.lon, cluster.center.lat])
              .addTo(map.current!)
            
            markersRef.current.push(marker)
          }
        })

        // Add user location marker
        if (userLocation) {
          const userMarkerEl = document.createElement('div')
          
          // Create SVG element
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
          svg.setAttribute('width', '20')
          svg.setAttribute('height', '20')
          svg.setAttribute('viewBox', '0 0 20 20')
          svg.style.animation = 'pulse 2s infinite'
          
          const circle1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
          circle1.setAttribute('cx', '10')
          circle1.setAttribute('cy', '10')
          circle1.setAttribute('r', '8')
          circle1.setAttribute('fill', '#036939')
          circle1.setAttribute('stroke', 'white')
          circle1.setAttribute('stroke-width', '3')
          
          const circle2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
          circle2.setAttribute('cx', '10')
          circle2.setAttribute('cy', '10')
          circle2.setAttribute('r', '3')
          circle2.setAttribute('fill', 'white')
          
          svg.appendChild(circle1)
          svg.appendChild(circle2)
          userMarkerEl.appendChild(svg)

          const userMarker = new maplibregl.Marker(userMarkerEl)
            .setLngLat([userLocation[1], userLocation[0]])
            .addTo(map.current!)
          
          markersRef.current.push(userMarker)
        }
      }
    }

    map.current.on('zoomend', handleZoomEnd)

    return () => {
      if (map.current) {
        map.current.off('zoomend', handleZoomEnd)
      }
    }
  }, [mapLoaded, placesWithDistance, poisWithDistance, showPOIs, userLocation, showPlacePopup, showPOIPopup, showClusterPopup])

  // Handle centering on user location
  useEffect(() => {
    if (userLocation && centerTrigger > 0 && map.current) {
      map.current.flyTo({
        center: [userLocation[1], userLocation[0]],
        zoom: 12
      })
    }
  }, [userLocation, centerTrigger])

  // Initialize with user location if available
  useEffect(() => {
    if (userLocation && centerTrigger === 0 && map.current) {
      map.current.flyTo({
        center: [userLocation[1], userLocation[0]],
        zoom: 12
      })
    }
  }, [userLocation, mapLoaded])

  const handleGetDirections = (item: Place | POI) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lon}`
    window.open(url, '_blank')
  }

  const handleCenterOnLocation = () => {
    if (userLocation) {
      setCenterTrigger(prev => prev + 1)
    } else {
      refreshLocation()
    }
  }

  const nearestPlace = userLocation && placesWithDistance.length > 0 
    ? placesWithDistance.reduce((nearest, place) => 
        (place.calculatedDistance || 0) < (nearest.calculatedDistance || Infinity) ? place : nearest
      ) 
    : null

  // Sort places by distance if user location is available
  const sortedPlaces = [...placesWithDistance].sort((a, b) => {
    if (a.calculatedDistance && b.calculatedDistance) {
      return a.calculatedDistance - b.calculatedDistance
    }
    return 0
  })

  return (
    <div className="relative w-full h-full">
      {/* Interactive MapLibre Map */}
      {mapError ? (
        <div className="h-full w-full bg-muted flex items-center justify-center">
          <div className="text-center p-4">
            <h3 className="text-lg font-semibold mb-2">Map Loading Error</h3>
            <p className="text-muted-foreground mb-4">{mapError}</p>
            <Button onClick={() => setMapError(null)}>
              Retry
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div 
            ref={mapContainer} 
            className="map-container w-full h-full absolute inset-0"
            style={{ minHeight: '400px', height: '100%', width: '100%' }}
          />
          {!mapLoaded && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                <p className="text-sm text-muted-foreground">Loading map...</p>
              </div>
            </div>
          )}
        </>
      )}

      {/* Map Controls */}
      <div className="absolute top-4 right-4 space-y-2 z-30">
        <Button 
          size="icon" 
          variant="secondary" 
          className="shadow-lg"
          onClick={handleCenterOnLocation}
          title="Center on my location"
        >
          <Crosshair size={20} />
        </Button>
        <Button
          size="icon"
          variant={showPOIs ? "default" : "secondary"}
          className="shadow-lg"
          onClick={() => setShowPOIs(!showPOIs)}
          title="Toggle POIs"
        >
          <TreeEvergreen size={20} />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          className="shadow-lg"
          onClick={() => setMapView(mapView === 'map' ? 'list' : 'map')}
          title="Toggle view"
        >
          <Navigation size={20} />
        </Button>
      </div>

      {/* Quick Info */}
      <div className="absolute top-4 left-4 z-30">
        <Card className="shadow-lg">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 text-sm">
              <Info size={16} className="text-primary" />
              <span>Tap pins for details</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stats Bar */}
      <div className="absolute bottom-4 left-4 z-30">
        <Card className="shadow-lg">
          <CardContent className="p-3">
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <svg width="16" height="16" viewBox="0 0 16 16">
                  <path d="M8 1.33C6.27 1.33 3.33 2.87 3.33 6c0 3.5 4.67 8.67 4.67 8.67s4.67-5.17 4.67-8.67c0-3.13-2.94-4.67-4.67-4.67z" 
                        fill="#036939" stroke="white" stroke-width="1.33"/>
                  <circle cx="8" cy="6" r="1.67" fill="white"/>
                </svg>
                <span className="font-medium">{placesWithDistance.length}</span>
                <span className="text-muted-foreground">Places</span>
              </div>
              {showPOIs && (
                <div className="flex items-center gap-1">
                  <svg width="16" height="16" viewBox="0 0 16 16">
                    <circle cx="8" cy="8" r="7" fill="#66C800" stroke="white" stroke-width="2"/>
                    <circle cx="8" cy="8" r="3" fill="white"/>
                  </svg>
                  <span className="font-medium">{poisWithDistance.length}</span>
                  <span className="text-muted-foreground">POIs</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <svg width="16" height="16" viewBox="0 0 16 16">
                  <path d="M8 1.33C6.27 1.33 3.33 2.87 3.33 6c0 3.5 4.67 8.67 4.67 8.67s4.67-5.17 4.67-8.67c0-3.13-2.94-4.67-4.67-4.67z" 
                        fill="#353535" stroke="white" stroke-width="1.33"/>
                  <text x="8" y="7" text-anchor="middle" fill="white" 
                        font-family="Arial, sans-serif" font-weight="bold" font-size="4.5">
                    2+
                  </text>
                </svg>
                <span className="text-muted-foreground">Clusters</span>
              </div>
              {userLocation && (
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 flex items-center justify-center">
                    <div 
                      className="w-4 h-4 rounded-full bg-primary border-2 border-white relative"
                      style={{ animation: 'pulse 2s infinite' }}
                    >
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white rounded-full"></div>
                    </div>
                  </div>
                  <span className="text-muted-foreground">My Location</span>
                </div>
              )}
              {nearestPlace && (
                <div className="flex items-center gap-1">
                  <Navigation size={16} className="text-accent" />
                  <span className="font-medium">
                    {formatDistance(nearestPlace.calculatedDistance || 0)}
                  </span>
                  <span className="text-muted-foreground">Nearest</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* List View Overlay */}
      {mapView === 'list' && (
        <div className="absolute inset-0 bg-background/95 z-25 overflow-y-auto">
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Nearby Places</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMapView('map')}
              >
                <X size={16} />
              </Button>
            </div>
            
            {sortedPlaces.map((place) => (
              <Card key={place.id} className="cursor-pointer hover:bg-muted/50 transition-colors">
                <CardContent 
                  className="p-4"
                  onClick={() => setSelectedPlace(place)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{place.name}</h3>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary" className="text-xs">
                          {place.designations && place.designations.length > 0 
                            ? getDesignationNames(place.designations).join(', ')
                            : 'Unknown'
                          }
                        </Badge>
                        <div className="flex items-center gap-1">
                          <Star size={14} className="text-yellow-500 fill-yellow-500" />
                          <span className="text-sm">{place.rating}</span>
                        </div>
                        {place.calculatedDistance && (
                          <span className="text-xs text-muted-foreground">
                            {formatDistance(place.calculatedDistance)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {place.description}
                      </p>
                    </div>
                    <MapPin size={16} className="text-primary ml-2 flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Selected Place Detail Modal - Only show in list view or when popup is closed */}
      {selectedPlace && mapView === 'list' && (
        <div className="absolute inset-0 bg-black/50 flex items-end z-40">
          <Card className="w-full rounded-t-lg rounded-b-none max-h-[70vh] overflow-y-auto">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">{selectedPlace.name}</h2>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">
                      {selectedPlace.designations && selectedPlace.designations.length > 0 
                        ? getDesignationNames(selectedPlace.designations).join(', ')
                        : 'Unknown'
                      }
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Star size={16} className="text-yellow-500 fill-yellow-500" />
                      <span className="font-medium">{selectedPlace.rating}</span>
                    </div>
                    {selectedPlace.calculatedDistance && (
                      <span className="text-sm text-muted-foreground">
                        {formatDistance(selectedPlace.calculatedDistance)} away
                      </span>
                    )}
                  </div>
                </div>
                <Button 
                  size="icon" 
                  variant="ghost"
                  onClick={() => setSelectedPlace(null)}
                >
                  <X size={20} />
                </Button>
              </div>

              <p className="text-muted-foreground mb-4">
                {selectedPlace.description}
              </p>

              <div className="space-y-4 mb-6">
                <div>
                  <h4 className="font-semibold mb-2">Activities</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedPlace.activities.map((activity) => (
                      <Badge key={activity} variant="outline">
                        {activity}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Details</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Hours:</span> {selectedPlace.hours}
                    </div>
                    <div>
                      <span className="font-medium">Fees:</span> {selectedPlace.fees}
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Amenities</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedPlace.amenities.map((amenity) => (
                      <Badge key={amenity} variant="secondary" className="text-xs">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                  className="flex-1"
                  onClick={() => handleGetDirections(selectedPlace)}
                >
                  <DirectionsIcon size={16} className="mr-2" />
                  Get Directions
                </Button>
                <Button variant="outline" className="flex-1">
                  <Star size={16} className="mr-2" />
                  Save
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Selected POI Detail Modal - Only show in list view or when popup is closed */}
      {selectedPOI && mapView === 'list' && (
        <div className="absolute inset-0 bg-black/50 flex items-end z-40">
          <Card className="w-full rounded-t-lg rounded-b-none max-h-[70vh] overflow-y-auto">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-xl font-bold mb-1">{selectedPOI.name}</h2>
                  <div className="flex items-center gap-2 mb-2">
                    {selectedPOI.taxonomies.map(taxonomyId => {
                      const taxonomy = getTaxonomyById(taxonomyId)
                      return taxonomy ? (
                        <Badge key={taxonomyId} variant="secondary">
                          {taxonomy.name}
                        </Badge>
                      ) : null
                    })}
                    <div className="flex items-center gap-1">
                      <Star size={16} className="text-yellow-500 fill-yellow-500" />
                      <span className="font-medium">{selectedPOI.rating}</span>
                    </div>
                    {selectedPOI.calculatedDistance && (
                      <span className="text-sm text-muted-foreground">
                        {formatDistance(selectedPOI.calculatedDistance)} away
                      </span>
                    )}
                  </div>
                </div>
                <Button 
                  size="icon" 
                  variant="ghost"
                  onClick={() => setSelectedPOI(null)}
                >
                  <X size={20} />
                </Button>
              </div>

              <p className="text-muted-foreground mb-4">
                {selectedPOI.description}
              </p>

              <div className="space-y-4 mb-6">
                <div>
                  <h4 className="font-semibold mb-2">Features</h4>
                  <div className="space-y-2">
                    {selectedPOI.taxonomies.map(taxonomyId => {
                      const taxonomy = getTaxonomyById(taxonomyId)
                      return taxonomy ? (
                        <div key={taxonomyId} className="border-l-2 border-primary/30 pl-3">
                          <h5 className="font-medium text-sm">{taxonomy.name}</h5>
                          <p className="text-xs text-muted-foreground">{taxonomy.description}</p>
                        </div>
                      ) : null
                    })}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Coordinates</h4>
                  <div className="text-sm">
                    <span className="font-medium">Lat:</span> {selectedPOI.lat.toFixed(4)}, <span className="font-medium">Lon:</span> {selectedPOI.lon.toFixed(4)}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                  className="flex-1"
                  onClick={() => handleGetDirections(selectedPOI)}
                >
                  <DirectionsIcon size={16} className="mr-2" />
                  Get Directions
                </Button>
                <Button variant="outline" className="flex-1">
                  <Star size={16} className="mr-2" />
                  Save
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}