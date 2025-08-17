// MapLibre GL types for features and events
export interface PoiFeature {
  type: 'Feature'
  properties: {
    id: string
    name: string
    category: string
    description: string
    rating: number
    taxonomies: string[]
    cluster?: boolean
    cluster_id?: number
    point_count?: number
  }
  geometry: {
    type: 'Point'
    coordinates: [number, number]
  }
}

export interface BoundaryFeature {
  type: 'Feature'
  properties: {
    id: string
    name: string
    designation: string
    description: string
  }
  geometry: {
    type: 'Polygon'
    coordinates: number[][][]
  }
}

export interface ViewState {
  longitude: number
  latitude: number
  zoom: number
}

export interface MapStyle {
  version: number
  sources: Record<string, any>
  layers: any[]
}