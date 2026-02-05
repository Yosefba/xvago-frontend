'use client'

import React from 'react'
import Map, { Marker } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import { MapPin } from 'lucide-react'

const MAPBOX_API_KEY = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN
const MAP_STYLE = 'mapbox://styles/paimei98/cmfbh5ii4005k01qwbyl84ten'

interface MapSectionProps {
  lng: number
  lat: number
  zoom?: number
  interactive?: boolean
  height?: string
  markerSize?: 'sm' | 'lg'
}

/**
 * Lazy-loadable map component that wraps react-map-gl/mapbox
 * This is dynamically imported to reduce initial bundle size (~200KB gzip)
 */
const MapSection: React.FC<MapSectionProps> = ({
  lng,
  lat,
  zoom = 15,
  interactive = false,
  height = '100%',
  markerSize = 'sm',
}) => {
  const iconClasses =
    markerSize === 'lg'
      ? 'h-10 w-10 fill-indigo-500/40 stroke-indigo-500 drop-shadow-lg'
      : 'h-8 w-8 fill-indigo-500/40 stroke-indigo-500'

  return (
    <Map
      initialViewState={{
        longitude: lng,
        latitude: lat,
        zoom,
      }}
      style={{ height, width: '100%' }}
      mapStyle={MAP_STYLE}
      mapboxAccessToken={MAPBOX_API_KEY}
      interactive={interactive}
    >
      <Marker longitude={lng} latitude={lat} anchor="bottom">
        <MapPin className={iconClasses} strokeWidth={1.5} />
      </Marker>
    </Map>
  )
}

export default MapSection
