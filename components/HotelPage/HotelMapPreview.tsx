'use client'

import React, { useState } from 'react'
import { useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'
import { MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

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
  variant?: 'embedded' | 'panoramic' | 'standalone'
}

const HotelMapPreview: React.FC<HotelMapPreviewProps> = ({
  coordinates,
  hotelName,
  variant = 'panoramic',
}) => {
  const t = useTranslations('hotel.map')
  const [mapDialogOpen, setMapDialogOpen] = useState(false)
  const [lng, lat] = coordinates

  const mapHeightClass = cn(
    variant === 'panoramic' && 'h-[260px] md:h-[360px] xl:h-[420px]',
    variant === 'embedded' && 'h-[240px] md:h-[320px]',
    variant === 'standalone' && 'h-[240px] md:h-[320px]'
  )

  return (
    <>
      <div
        className={cn(
          'text-card-foreground flex h-full flex-col',
          variant === 'standalone' && 'bg-card rounded-4xl border p-8'
        )}
      >
        <div className={cn('flex items-center justify-between gap-2', variant === 'embedded' ? 'mb-3' : 'mb-2')}>
          <div className="space-y-1">
            <p className="text-foreground text-lg font-semibold tracking-tight">{t('title')}</p>
          </div>
        </div>

        <div
          className={cn(
            'relative w-full overflow-hidden border',
            variant === 'embedded' && 'rounded-2xl border-border/70',
            variant === 'panoramic' && 'rounded-3xl border-border/70',
            variant === 'standalone' && 'rounded-4xl'
          )}
        >
          <button
            type="button"
            className="bg-background/90 text-foreground border-border/80 hover:bg-background absolute top-3 right-3 z-10 rounded-full border px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur transition-colors"
            onClick={() => setMapDialogOpen(true)}
          >
            {t('expand')}
          </button>
          <div className={cn('w-full', mapHeightClass)}>
            <MapSection lng={lng} lat={lat} zoom={15} interactive={false} />
          </div>
        </div>
      </div>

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
