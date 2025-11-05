import React, { Component, ReactNode } from 'react'

interface MapWrapperProps {
  children: ReactNode
  fallback?: ReactNode
}

interface MapWrapperState {
  hasError: boolean
  error: Error | null
}

class MapWrapper extends Component<MapWrapperProps, MapWrapperState> {
  constructor(props: MapWrapperProps) {
    super(props)
    this.state = {
      hasError: false,
      error: null
    }
  }

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      error
    }
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Map component error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="w-full h-full flex items-center justify-center bg-muted/20 rounded-lg">
          <div className="text-center p-4">
            <p className="text-muted-foreground">Map temporarily unavailable</p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default MapWrapper
