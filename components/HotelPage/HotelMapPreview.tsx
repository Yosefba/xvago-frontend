'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import Map, { Marker } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import { MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerOverlay,
  DrawerPortal,
  DrawerClose,
} from '@/components/ui/drawer'
import { ScrollArea } from '@/components/ui/scroll-area'

const MAPBOX_API_KEY = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN
const MAX_VISIBLE_POIS = 5

type PoiItem = {
  name: string
  distance: number
}

interface HotelMapPreviewProps {
  coordinates: [number, number] // [lng, lat]
  hotelName: string
  pointsOfInterest?: Record<string, PoiItem[]>
}

const formatDistance = (distance: number) => {
  return distance >= 1000 ? `${(distance / 1000).toFixed(1)} km` : `${distance} m`
}

const PoiList: React.FC<{ pois: Record<string, PoiItem[]> }> = ({ pois }) => (
  <div className="flex flex-col gap-3">
    {Object.entries(pois).map(([category, items]) => (
      <div key={category} className="space-y-1.5">
        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          {category}
        </p>
        <div className="flex flex-col gap-2">
          {items.map((poi, index) => (
            <div key={`${category}-${index}`} className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <MapPin className="text-muted-foreground h-4 w-4" />
                <span className="text-foreground truncate text-sm">{poi.name}</span>
              </div>
              <span className="text-muted-foreground text-xs font-medium">
                {formatDistance(poi.distance)}
              </span>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
)

const HotelMapPreview: React.FC<HotelMapPreviewProps> = ({
  coordinates,
  hotelName,
  pointsOfInterest,
}) => {
  const t = useTranslations('hotel.map')
  const [poiDialogOpen, setPoiDialogOpen] = useState(false)
  const [poiDrawerOpen, setPoiDrawerOpen] = useState(false)
  const [mapDialogOpen, setMapDialogOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [lng, lat] = coordinates

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 768px)')
    const updateMatch = () => setIsMobile(mediaQuery.matches)
    updateMatch()
    mediaQuery.addEventListener('change', updateMatch)
    return () => mediaQuery.removeEventListener('change', updateMatch)
  }, [])

  const totalPois = useMemo(
    () =>
      pointsOfInterest
        ? Object.values(pointsOfInterest).reduce((acc, pois) => acc + pois.length, 0)
        : 0,
    [pointsOfInterest]
  )
  const needsSeeAll = totalPois > MAX_VISIBLE_POIS
  const hasPois = totalPois > 0

  const limitedPois = useMemo(() => {
    if (!pointsOfInterest) return {}
    const limited: Record<string, PoiItem[]> = {}
    let count = 0
    for (const [category, pois] of Object.entries(pointsOfInterest)) {
      if (count >= MAX_VISIBLE_POIS) break
      const remaining = MAX_VISIBLE_POIS - count
      limited[category] = pois.slice(0, remaining)
      count += limited[category].length
    }
    return limited
  }, [pointsOfInterest])

  const handleSeeAllClick = () => {
    if (isMobile) {
      setPoiDrawerOpen(true)
    } else {
      setPoiDialogOpen(true)
    }
  }

  return (
    <>
      <div className="bg-card text-card-foreground flex h-full flex-col rounded-[60px] border p-8">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="space-y-1">
            <p className="text-foreground text-lg font-semibold tracking-tight">{t('title')}</p>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-4 pt-2 md:flex-row">
          {hasPois && (
            <div className="flex w-full flex-col gap-3 md:max-w-xs">
              <p className="text-muted-foreground text-sm">{t('nearby', { hotel: hotelName })}</p>
              <PoiList pois={limitedPois} />
              {needsSeeAll && (
                <Button
                  variant="ghost"
                  className="justify-start px-0 text-sm font-semibold"
                  onClick={handleSeeAllClick}
                >
                  {t('seeAll', { count: totalPois })}
                </Button>
              )}
            </div>
          )}

          <div className="relative w-full overflow-hidden rounded-4xl border">
            <button
              type="button"
              className="bg-background/80 absolute top-3 right-3 z-10 rounded-full px-3 py-1 text-xs font-semibold shadow-md backdrop-blur"
              onClick={() => setMapDialogOpen(true)}
            >
              {t('expand')}
            </button>
            <div className="h-[240px] w-full md:h-[320px]">
              <Map
                initialViewState={{
                  longitude: lng,
                  latitude: lat,
                  zoom: 15,
                }}
                style={{ height: '100%', width: '100%' }}
                mapStyle="mapbox://styles/paimei98/cmfbh5ii4005k01qwbyl84ten"
                mapboxAccessToken={MAPBOX_API_KEY}
                interactive={false}
              >
                <Marker longitude={lng} latitude={lat} anchor="bottom">
                  <MapPin
                    className="h-8 w-8 fill-indigo-500/40 stroke-indigo-500"
                    strokeWidth={1.5}
                  />
                </Marker>
              </Map>
            </div>
          </div>
        </div>
      </div>

      {/* POI Dialog (desktop) */}
      <Dialog open={poiDialogOpen} onOpenChange={setPoiDialogOpen}>
        <DialogContent className="max-h-[80vh] max-w-xl overflow-hidden">
          <DialogHeader>
            <DialogTitle>{t('allPois')}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-4">
            {pointsOfInterest && <PoiList pois={pointsOfInterest} />}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* POI Drawer (mobile) */}
      <Drawer open={poiDrawerOpen} onOpenChange={setPoiDrawerOpen}>
        <DrawerPortal>
          <DrawerOverlay />
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{t('allPois')}</DrawerTitle>
              <DrawerDescription>{t('drawerDescription', { hotel: hotelName })}</DrawerDescription>
            </DrawerHeader>
            <div className="px-4 pb-6">
              <ScrollArea className="max-h-[60vh]">
                {pointsOfInterest && <PoiList pois={pointsOfInterest} />}
              </ScrollArea>
              <DrawerClose asChild>
                <Button variant="secondary" className="mt-4 w-full">
                  {t('close')}
                </Button>
              </DrawerClose>
            </div>
          </DrawerContent>
        </DrawerPortal>
      </Drawer>

      {/* Full map dialog */}
      <Dialog open={mapDialogOpen} onOpenChange={setMapDialogOpen}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>{hotelName || t('locationFallback')}</DialogTitle>
          </DialogHeader>
          <div className="h-[70vh] w-full overflow-hidden rounded-xl border">
            <Map
              initialViewState={{
                longitude: lng,
                latitude: lat,
                zoom: 14,
              }}
              style={{ height: '100%', width: '100%' }}
              mapStyle="mapbox://styles/paimei98/cmfbh5ii4005k01qwbyl84ten"
              mapboxAccessToken={MAPBOX_API_KEY}
            >
              <Marker longitude={lng} latitude={lat} anchor="bottom">
                <MapPin
                  className="h-10 w-10 fill-indigo-500/40 stroke-indigo-500 drop-shadow-lg"
                  strokeWidth={1.5}
                />
              </Marker>
            </Map>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default HotelMapPreview
