import { useState, useEffect, useCallback } from 'react'
import { Source, Layer, useMap } from 'react-map-gl/maplibre'
import type { CircleLayer, SymbolLayer, FillLayer, LineLayer, MapLayerMouseEvent } from 'react-map-gl/maplibre'
import { MapPin, TreeEvergreen } from '@phosphor-icons/react'
import type { Place, POI } from '@/lib/data'
import type { PoiFeature, BoundaryFeature } from '@/types/map'

interface SearchMapViewProps {
  places: Place[]
  pois: POI[]
  showPOIs: boolean
  userLocation: [number, number] | null
  onPoiSelected?: (poi: POI) => void
  onPlaceSelected?: (place: Place) => void
  onViewportChanged?: (viewState: any) => void
}

export default function SearchMapView({
  places,
  pois,
  showPOIs,
  userLocation,
  onPoiSelected,
  onPlaceSelected,
  onViewportChanged
}: SearchMapViewProps) {
  const [poiGeoJSON, setPoiGeoJSON] = useState<any>(null)
  const [boundaryGeoJSON, setBoundaryGeoJSON] = useState<any>(null)
  const [hoveredBoundary, setHoveredBoundary] = useState<string | null>(null)
  const { current: map } = useMap()

  // Load POIs data from local file and merge with component data
  useEffect(() => {
    const loadGeoData = async () => {
      try {
        // Load POI data
        const poiResponse = await fetch('/data/pois.geojson')
        const remotePois = await poiResponse.json()
        
        // Merge remote POIs with component POIs
        const allPoiFeatures: PoiFeature[] = [
          ...remotePois.features,
          ...pois.map(poi => ({
            type: 'Feature' as const,
            properties: {
              id: poi.id,
              name: poi.name,
              category: 'poi',
              description: poi.description,
              rating: poi.rating,
              taxonomies: poi.taxonomies
            },
            geometry: {
              type: 'Point' as const,
              coordinates: [poi.lon, poi.lat]
            }
          })),
          ...places.map(place => ({
            type: 'Feature' as const,
            properties: {
              id: place.id,
              name: place.name,
              category: 'place',
              description: place.description,
              rating: place.rating,
              taxonomies: []
            },
            geometry: {
              type: 'Point' as const,
              coordinates: [place.lon, place.lat]
            }
          }))
        ]

        setPoiGeoJSON({
          type: 'FeatureCollection',
          features: allPoiFeatures
        })

        // Load boundary data
        const boundaryResponse = await fetch('/data/boundaries.geojson')
        const boundaries = await boundaryResponse.json()
        setBoundaryGeoJSON(boundaries)
      } catch (error) {
        console.error('Error loading GeoJSON data:', error)
        
        // Fallback to component data only
        const fallbackFeatures: PoiFeature[] = [
          ...pois.map(poi => ({
            type: 'Feature' as const,
            properties: {
              id: poi.id,
              name: poi.name,
              category: 'poi',
              description: poi.description,
              rating: poi.rating,
              taxonomies: poi.taxonomies
            },
            geometry: {
              type: 'Point' as const,
              coordinates: [poi.lon, poi.lat]
            }
          })),
          ...places.map(place => ({
            type: 'Feature' as const,
            properties: {
              id: place.id,
              name: place.name,
              category: 'place',
              description: place.description,
              rating: place.rating,
              taxonomies: []
            },
            geometry: {
              type: 'Point' as const,
              coordinates: [place.lon, place.lat]
            }
          }))
        ]

        setPoiGeoJSON({
          type: 'FeatureCollection',
          features: fallbackFeatures
        })
      }
    }

    loadGeoData()
  }, [pois, places])

  // Handle map click events
  const handleMapClick = useCallback((event: MapLayerMouseEvent) => {
    const features = event.features
    if (!features || features.length === 0) return

    const feature = features[0]
    const { layer, properties } = feature

    if (layer.id === 'clusters') {
      // Handle cluster click - zoom to expand
      if (map && properties?.cluster_id) {
        const source = map.getSource('pois')
        if (source && 'getClusterExpansionZoom' in source) {
          (source as any).getClusterExpansionZoom(properties.cluster_id, (err: any, zoom: number) => {
            if (err) return

            map.easeTo({
              center: feature.geometry.coordinates as [number, number],
              zoom: zoom,
              duration: 500
            })
          })
        }
      }
    } else if (layer.id === 'unclustered-point') {
      // Handle POI/Place click
      const isPlace = properties?.category === 'place'
      
      if (isPlace && onPlaceSelected) {
        const place = places.find(p => p.id === properties?.id)
        if (place) onPlaceSelected(place)
      } else if (!isPlace && onPoiSelected) {
        const poi = pois.find(p => p.id === properties?.id)
        if (poi) onPoiSelected(poi)
      }
    } else if (layer.id === 'boundary-fill') {
      // Handle boundary click
      console.log('Boundary clicked:', properties?.name)
    }
  }, [map, places, pois, onPlaceSelected, onPoiSelected])

  // Set up click handlers when map loads
  useEffect(() => {
    if (!map) return

    const handleClick = (event: any) => {
      const features = map.queryRenderedFeatures(event.point, {
        layers: ['clusters', 'unclustered-point', 'boundary-fill']
      })
      
      if (features.length > 0) {
        handleMapClick({ ...event, features })
      }
    }

    map.on('click', handleClick)

    return () => {
      map.off('click', handleClick)
    }
  }, [map, handleMapClick])

  // Layer definitions
  const clusterLayer: CircleLayer = {
    id: 'clusters',
    type: 'circle',
    source: 'pois',
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': [
        'step',
        ['get', 'point_count'],
        '#51bbd6',
        100,
        '#f1f075',
        750,
        '#f28cb1'
      ],
      'circle-radius': [
        'step',
        ['get', 'point_count'],
        20,
        100,
        30,
        750,
        40
      ],
      'circle-stroke-width': 2,
      'circle-stroke-color': '#fff'
    }
  }

  const clusterCountLayer: SymbolLayer = {
    id: 'cluster-count',
    type: 'symbol',
    source: 'pois',
    filter: ['has', 'point_count'],
    layout: {
      'text-field': '{point_count_abbreviated}',
      'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
      'text-size': 12
    },
    paint: {
      'text-color': '#ffffff'
    }
  }

  const unclusteredPointLayer: CircleLayer = {
    id: 'unclustered-point',
    type: 'circle',
    source: 'pois',
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-color': [
        'case',
        ['==', ['get', 'category'], 'place'],
        '#036939', // Primary color for places
        '#66C800'  // Secondary color for POIs
      ],
      'circle-radius': [
        'case',
        ['==', ['get', 'category'], 'place'],
        8,
        6
      ],
      'circle-stroke-width': 2,
      'circle-stroke-color': '#fff'
    }
  }

  const boundaryFillLayer: FillLayer = {
    id: 'boundary-fill',
    type: 'fill',
    source: 'boundaries',
    paint: {
      'fill-color': [
        'case',
        ['==', ['get', 'id'], hoveredBoundary || ''],
        '#036939',
        'transparent'
      ],
      'fill-opacity': [
        'case',
        ['==', ['get', 'id'], hoveredBoundary || ''],
        0.3,
        0.1
      ]
    }
  }

  const boundaryLineLayer: LineLayer = {
    id: 'boundary-line',
    type: 'line',
    source: 'boundaries',
    paint: {
      'line-color': [
        'case',
        ['==', ['get', 'id'], hoveredBoundary || ''],
        '#036939',
        '#66C800'
      ],
      'line-width': [
        'case',
        ['==', ['get', 'id'], hoveredBoundary || ''],
        3,
        2
      ],
      'line-opacity': 0.8
    }
  }

  // User location layer
  const userLocationLayer: CircleLayer = {
    id: 'user-location',
    type: 'circle',
    source: 'user-location',
    paint: {
      'circle-color': '#036939',
      'circle-radius': 8,
      'circle-stroke-width': 3,
      'circle-stroke-color': '#ffffff'
    }
  }

  const userLocationGeoJSON = userLocation ? {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'Point',
        coordinates: [userLocation[1], userLocation[0]]
      }
    }]
  } : null

  if (!poiGeoJSON) {
    return null
  }

  return (
    <>
      {/* POI and Places Source with Clustering */}
      <Source
        id="pois"
        type="geojson"
        data={poiGeoJSON}
        cluster={true}
        clusterMaxZoom={14}
        clusterRadius={50}
      >
        <Layer {...clusterLayer} />
        <Layer {...clusterCountLayer} />
        {showPOIs && <Layer {...unclusteredPointLayer} />}
      </Source>

      {/* Boundary Source */}
      {boundaryGeoJSON && (
        <Source
          id="boundaries"
          type="geojson"
          data={boundaryGeoJSON}
        >
          <Layer {...boundaryFillLayer} />
          <Layer {...boundaryLineLayer} />
        </Source>
      )}

      {/* User Location Source */}
      {userLocationGeoJSON && (
        <Source
          id="user-location"
          type="geojson"
          data={userLocationGeoJSON}
        >
          <Layer {...userLocationLayer} />
        </Source>
      )}
    </>
  )
}