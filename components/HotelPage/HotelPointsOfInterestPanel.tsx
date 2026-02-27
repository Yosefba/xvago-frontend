'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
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

const MAX_VISIBLE_POIS = 5

type PoiItem = {
  name: string
  distance: number
}

interface HotelPointsOfInterestPanelProps {
  hotelName: string
  pointsOfInterest?: Record<string, PoiItem[]>
  variant?: 'embedded' | 'standalone'
}

const formatDistance = (distance: number) => {
  return distance >= 1000 ? `${(distance / 1000).toFixed(1)} km` : `${distance} m`
}

const PoiList: React.FC<{ pois: Record<string, PoiItem[]> }> = ({ pois }) => (
  <div className="flex flex-col gap-3">
    {Object.entries(pois).map(([category, items]) => (
      <div key={category} className="space-y-1.5">
        <p className="text-muted-foreground text-xs font-semibold tracking-wide capitalize">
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

const HotelPointsOfInterestPanel: React.FC<HotelPointsOfInterestPanelProps> = ({
  hotelName,
  pointsOfInterest,
  variant = 'embedded',
}) => {
  const t = useTranslations('hotel.map')
  const [poiDialogOpen, setPoiDialogOpen] = useState(false)
  const [poiDrawerOpen, setPoiDrawerOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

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
  const hasPois = totalPois > 0
  const needsSeeAll = totalPois > MAX_VISIBLE_POIS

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

  if (!hasPois) {
    return null
  }

  const handleSeeAllClick = () => {
    if (isMobile) {
      setPoiDrawerOpen(true)
    } else {
      setPoiDialogOpen(true)
    }
  }

  return (
    <>
      <div
        className={cn(
          'text-card-foreground flex h-full flex-col',
          variant === 'standalone' && 'bg-card rounded-4xl border p-8'
        )}
      >
        <div className="mb-2 space-y-1">
          <p className="text-foreground text-base font-semibold tracking-tight">{t('allPois')}</p>
          <p className="text-muted-foreground text-sm">{t('nearby', { hotel: hotelName })}</p>
        </div>

        <div className="flex flex-1 flex-col gap-2.5 pt-2">
          <PoiList pois={limitedPois} />
          {needsSeeAll && (
            <Button
              variant="ghost"
              className="text-primary hover:text-primary/90 mt-2 h-auto w-fit justify-start px-0 text-sm font-semibold hover:bg-transparent"
              onClick={handleSeeAllClick}
            >
              {t('seeAll', { count: totalPois })}
            </Button>
          )}
        </div>
      </div>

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
    </>
  )
}

export default HotelPointsOfInterestPanel
