'use client'

import React, { useState } from 'react'
import { useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'
import { MapPin, Maximize2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { HOTEL_PAGE_EMBEDDED_TITLE, HOTEL_PAGE_SECTION_TITLE } from './sectionStyles'

// Dynamically import map component to reduce initial bundle (~200KB gzip)
const MapSection = dynamic(() => import('./MapSection'), {
  ssr: false,
  loading: () => (
    <div className="bg-muted flex h-full w-full animate-pulse items-center justify-center">
      <MapPin className="text-muted-foreground h-8 w-8" />
    </div>
  ),
})

interface HotelMapPreviewProps {
  coordinates: [number, number] // [lng, lat]
  hotelName: string
  address?: string
  variant?: 'embedded' | 'panoramic' | 'standalone'
}

const HotelMapPreview: React.FC<HotelMapPreviewProps> = ({
  coordinates,
  hotelName,
  address,
  variant = 'panoramic',
}) => {
  const t = useTranslations('hotel.map')
  const [mapDialogOpen, setMapDialogOpen] = useState(false)
  const [lng, lat] = coordinates

  const mapHeightClass = cn(
    variant === 'panoramic' && 'h-[280px] md:h-[420px] xl:h-[500px]',
    variant === 'embedded' && 'h-[240px] md:h-[320px]',
    variant === 'standalone' && 'h-[240px] md:h-[320px]'
  )
  const TitleTag = variant === 'embedded' ? 'h3' : 'h2'

  return (
    <>
      <section
        className={cn(
          'text-card-foreground flex h-full flex-col',
          variant === 'standalone' && 'bg-card rounded-4xl border p-6 sm:p-7 lg:p-8'
        )}
      >
        <header
          className={cn(
            'mb-4 flex items-center justify-between gap-3 sm:mb-5',
            variant === 'panoramic' && 'px-1'
          )}
        >
          <div className="min-w-0">
            <TitleTag
              className={variant === 'embedded' ? HOTEL_PAGE_EMBEDDED_TITLE : HOTEL_PAGE_SECTION_TITLE}
            >
              {t('title')}
            </TitleTag>
            <div className="mt-2 space-y-0.5 sm:mt-2.5">
              <p className="text-foreground text-sm leading-5 font-medium sm:text-[0.9375rem]">
                {hotelName}
              </p>
              {address && (
                <p className="text-muted-foreground text-sm leading-5">{address}</p>
              )}
            </div>
          </div>
        </header>

        <div
          className={cn(
            'relative w-full overflow-hidden border',
            variant === 'embedded' && 'border-border/70 rounded-2xl',
            variant === 'panoramic' && 'border-border/70 rounded-3xl',
            variant === 'standalone' && 'rounded-4xl'
          )}
        >
          <button
            type="button"
            className="bg-background/90 text-foreground border-border/80 hover:bg-background focus:ring-primary absolute top-3 right-3 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border shadow-sm backdrop-blur transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none"
            onClick={() => setMapDialogOpen(true)}
            aria-label={t('expand')}
            title={t('expand')}
          >
            <Maximize2 className="h-4 w-4" />
          </button>
          <div className={cn('w-full', mapHeightClass)}>
            <MapSection lng={lng} lat={lat} zoom={15} interactive={false} />
          </div>
        </div>
      </section>

      <Dialog open={mapDialogOpen} onOpenChange={setMapDialogOpen}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>{hotelName || t('locationFallback')}</DialogTitle>
          </DialogHeader>
          <div className="h-[70vh] w-full overflow-hidden rounded-xl border">
            <MapSection lng={lng} lat={lat} zoom={14} interactive={true} markerSize="lg" />
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default HotelMapPreview
