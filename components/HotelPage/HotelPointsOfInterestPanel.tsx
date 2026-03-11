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
  DrawerClose,
} from '@/components/ui/drawer'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  HOTEL_PAGE_BODY_TEXT,
  HOTEL_PAGE_EMBEDDED_TITLE,
  HOTEL_PAGE_META_TEXT,
  HOTEL_PAGE_SECTION_TITLE,
} from './sectionStyles'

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
      <section key={category} className="space-y-1.5">
        <h4 className={cn(HOTEL_PAGE_META_TEXT, 'font-semibold tracking-wide capitalize')}>
          {category}
        </h4>
        <div className="flex flex-col gap-2">
          {items.map((poi, index) => (
            <div key={`${category}-${index}`} className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <MapPin className="text-muted-foreground h-4 w-4" />
                <span className={cn(HOTEL_PAGE_BODY_TEXT, 'truncate')}>{poi.name}</span>
              </div>
              <span className={cn(HOTEL_PAGE_META_TEXT, 'font-medium')}>
                {formatDistance(poi.distance)}
              </span>
            </div>
          ))}
        </div>
      </section>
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

  const TitleTag = variant === 'embedded' ? 'h3' : 'h2'

  return (
    <>
      <section
        className={cn(
          'flex h-full flex-col',
          variant === 'standalone' && 'bg-card rounded-4xl border p-6 sm:p-7 lg:p-8'
        )}
      >
        <header className="mb-4 space-y-1">
          <TitleTag className={variant === 'embedded' ? HOTEL_PAGE_EMBEDDED_TITLE : HOTEL_PAGE_SECTION_TITLE}>
            {t('allPois')}
          </TitleTag>
          <p className={HOTEL_PAGE_META_TEXT}>{t('nearby', { hotel: hotelName })}</p>
        </header>

        <div className="flex flex-1 flex-col gap-2.5">
          <PoiList pois={limitedPois} />
          {needsSeeAll && (
            <Button
              variant="secondary"
              size="lg"
              className="mt-2 w-full"
              onClick={handleSeeAllClick}
            >
              {t('seeAll')}
            </Button>
          )}
        </div>
      </section>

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
        <DrawerContent className="bg-card h-[90dvh] max-h-[90dvh] overflow-hidden rounded-t-3xl! border-x-0 border-t p-0">
          <DrawerHeader className="shrink-0 px-5 pt-5 pb-3 text-left">
            <DrawerTitle>{t('allPois')}</DrawerTitle>
            <DrawerDescription>{t('drawerDescription', { hotel: hotelName })}</DrawerDescription>
          </DrawerHeader>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <ScrollArea className="min-h-0 flex-1">
              <div className="px-5 pb-4 pr-7">
                {pointsOfInterest && <PoiList pois={pointsOfInterest} />}
              </div>
            </ScrollArea>
            <div className="shrink-0 px-5 pt-4 pb-[max(env(safe-area-inset-bottom),1.5rem)]">
              <DrawerClose asChild>
                <Button variant="secondary" className="w-full">
                  {t('close')}
                </Button>
              </DrawerClose>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  )
}

export default HotelPointsOfInterestPanel
