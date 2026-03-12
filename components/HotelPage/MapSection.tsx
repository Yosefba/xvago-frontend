'use client'

import React, { useState } from 'react'
import Map, { Marker } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import { Hotel } from 'lucide-react'
import { motion } from 'framer-motion'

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
  const [isMapReady, setIsMapReady] = useState(false)
  const markerScale = markerSize === 'lg' ? 'scale-125' : 'scale-100'
  const hasValidCoordinates = Number.isFinite(lng) && Number.isFinite(lat)

  if (!MAPBOX_API_KEY || !hasValidCoordinates) {
    return (
      <div className="bg-muted text-muted-foreground flex h-full w-full items-center justify-center">
        <Hotel className="h-5 w-5" />
      </div>
    )
  }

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
      onLoad={() => setIsMapReady(true)}
      onRemove={() => setIsMapReady(false)}
    >
      {isMapReady && (
        <Marker longitude={lng} latitude={lat} anchor="bottom">
          <motion.div
            initial={{ scale: 0, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{
              type: 'spring',
              stiffness: 260,
              damping: 20,
              delay: 0.2,
            }}
            className={`relative flex flex-col items-center ${markerScale}`}
          >
            <div className="bg-popover text-popover-foreground border-popover rounded-full border-2 p-1.5 shadow-2xl ring-1 ring-black/5">
              <Hotel className="h-5 w-5" strokeWidth={2} />
            </div>
            <div className="border-t-popover -mt-[2px] h-0 w-0 border-t-[8px] border-r-[6px] border-l-[6px] border-r-transparent border-l-transparent" />
          </motion.div>
        </Marker>
      )}
    </Map>
  )
}

export default MapSection
