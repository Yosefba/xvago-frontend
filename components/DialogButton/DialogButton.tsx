'use client'

import React, { useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { useRouter } from '@/i18n/routing'
import { DetailedButton } from './DetailedButton'
import { HotelList } from './HotelList'
import { SearchResultDto } from '@/types/searchResultDto'
import { RoomOccupancyConfig } from '@/types/general'
import { ArrowLeft, X } from 'lucide-react'
import { useHotelsDialog } from '@/hooks/useHotelsDialog'
import { useBooking } from '@/hooks/useBooking'
import HotelPage from '../HotelPage/HotelPage'
import { PaymentForm } from '../PaymentForm'
import { Dialog, DialogPortal, DialogOverlay } from '@/components/ui/dialog'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { Button } from '@/components/ui/button'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'

interface SearchMetadata {
  component: '60ca7d1876f175e9e61c55003b551cb8'
  text: string
  check_in: string
  check_out: string
  destination: string
  guests: RoomOccupancyConfig
  numberOfNights: number
  numberOfGuests: number
  summery: string
  hotel_name?: string
  destinationPhoto?: {
    previewURL: string
    webformatURL: string
    largeImageURL: string
  }
}

interface DialogButtonProps {
  id: string
  data: SearchResultDto
  metadata: SearchMetadata
}

// Custom DialogContent with slide-from-right animation
// On desktop: centered dialog that slides from right
// On mobile: full-screen dialog that slides from right
const SlideFromRightDialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { fullScreen?: boolean }
>(({ className, children, fullScreen, ...props }, ref) => {
  return (
    <DialogPortal>
      {!fullScreen && <DialogOverlay className="bg-black/50" />}
      <DialogPrimitive.Content
        ref={ref}
        className={cn(
          'bg-background z-50 flex flex-col',
          // Desktop: centered with max width
          fullScreen
            ? 'fixed inset-0 h-full w-full'
            : 'fixed top-1/2 left-1/2 h-screen max-h-screen w-full max-w-7xl -translate-x-1/2 -translate-y-1/2',
          // Slide animation from right
          'data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=open]:duration-300',
          'data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=closed]:duration-200',
          className
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
})
SlideFromRightDialogContent.displayName = 'SlideFromRightDialogContent'

/**
 * DialogButton - Hotel search results from chat with full navigation support
 *
 * Features:
 * - Hotel list with filters and pagination
 * - Hotel detail view (placeholder - requires HotelPage components)
 * - Payment flow (placeholder - requires PaymentForm component)
 * - URL search param-based routing for deep linking
 *
 * URL Structure (using search params - Next.js friendly):
 * - List view: ?dialog=hotels&messageId=123
 * - Detail view: ?dialog=hotels&messageId=123&hotelId=456
 * - Payment view: ?dialog=hotels&messageId=123&hotelId=456&view=payment&rateHash=xxx
 */
export const DialogButton = React.memo<DialogButtonProps>(({ id, data, metadata }) => {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const chatId = params?.chatId as string | undefined
  const isMobile = useIsMobile()
  const [showHeader, setShowHeader] = useState(true)
  const scrollContainerRef = React.useRef<HTMLDivElement>(null)
  // Use the hotels dialog hook for state management and navigation
  const {
    open,
    loading,
    allHotels,
    openDialog,
    closeDialog,
    goBackFromDetail,
    goBackFromPayment,
    navigateToHotelDetail,
    navigateToPayment,
    loadMoreHotels,
    loadingMore,
    hasMore,
    viewState,
    hotelId,
    // Filter-related
    filters,
    updateFilter,
    clearFilters,
    hasFilters,
    activeFilterCount,
    availableFilters,
    loadingFilters,
    applyingFilters,
  } = useHotelsDialog({
    chatId,
    messageId: id,
    id,
    metadata,
    initialData: data,
  })

  // Get rateHash from URL for payment view
  const rateHash = searchParams.get('rateHash')

  // Payment flow hooks
  const { prebook, createBooking } = useBooking()

  // Use allHotels from hook so it updates when data is fetched, fallback to initial data
  const firstImage =
    metadata.destinationPhoto?.webformatURL ||
    allHotels?.[0]?.images?.[0]?.replace('{size}', '320x175') ||
    data?.hotels?.[0]?.images?.[0]?.replace('{size}', '320x175') ||
    ''

  const dialogTitle = metadata.destination

  // Simple scroll handler for header show/hide
  const handleScroll = React.useCallback((currentScrollY: number) => {
    if (currentScrollY < 10) {
      setShowHeader(true)
    } else if (currentScrollY > 100) {
      setShowHeader(false)
    }
  }, [])

  // Handle hotel card click
  const handleHotelClick = React.useCallback(
    (hid: number) => {
      navigateToHotelDetail(String(hid))
    },
    [navigateToHotelDetail]
  )

  return (
    <>
      <DetailedButton
        photoPath={firstImage}
        onOpen={openDialog}
        label={metadata.text}
        checkIn={metadata.check_in}
        checkOut={metadata.check_out}
      />

      {/* Non-modal so third-party portals (e.g. GLightbox) remain interactive */}
      <Dialog modal={false} open={open} onOpenChange={isOpen => !isOpen && closeDialog()}>
        <SlideFromRightDialogContent
          fullScreen={isMobile}
          // Prevent GLightbox (portal outside the dialog) clicks from closing the dialog
          onInteractOutside={event => event.preventDefault()}
          className="border"
        >
          <VisuallyHidden>
            <DialogPrimitive.Title>{dialogTitle}</DialogPrimitive.Title>
          </VisuallyHidden>
          {/* Header */}
          <div
            className={cn(
              'absolute top-0 right-0 left-0 z-10 flex items-center justify-between',
              'px-4 py-3 md:px-8 md:py-4',
              'pointer-events-none',
              'transition-all duration-300 ease-in-out',
              showHeader ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
            )}
          >
            {/* Back button for detail/payment views */}
            {viewState !== 'list' && (
              <Button
                variant="secondary"
                size="icon"
                onClick={viewState === 'payment' ? goBackFromPayment : goBackFromDetail}
                className={cn(
                  'pointer-events-auto h-10 w-10',
                  'bg-background/85 backdrop-blur-md',
                  'border-border shadow-md',
                  'transition-all duration-200 ease-in-out',
                  'hover:bg-background/95 rounded-full hover:shadow-lg'
                )}
              >
                <ArrowLeft size={20} />
              </Button>
            )}

            {/* Placeholder for list view */}
            {viewState === 'list' && <div className="h-10 w-10" />}

            {/* Title */}
            <div
              className={cn(
                'absolute left-1/2 -translate-x-1/2',
                'bg-background/85 backdrop-blur-md',
                'rounded-xl px-5 py-1.5',
                'border-border border shadow-md',
                'max-w-[60%] sm:max-w-[50%] md:max-w-[40%]'
              )}
            >
              <span
                className={cn(
                  'text-foreground block text-sm font-medium sm:text-[0.9375rem]',
                  'tracking-[0.01em]',
                  'overflow-hidden text-center text-ellipsis whitespace-nowrap'
                )}
              >
                {dialogTitle}
              </span>
            </div>

            {/* Close button */}
            {viewState === 'payment' ||
            (viewState === 'detail' && !isMobile) ||
            viewState === 'list' ? (
              <Button
                variant="secondary"
                size="icon"
                onClick={closeDialog}
                className={cn(
                  'pointer-events-auto h-10 w-10',
                  'bg-background/85 backdrop-blur-md',
                  'border-border shadow-md',
                  'transition-all duration-200 ease-in-out',
                  'hover:bg-background/95 rounded-full hover:shadow-lg'
                )}
              >
                <X size={20} />
              </Button>
            ) : (
              <div className="h-10 w-10" />
            )}
          </div>

          <div
            ref={scrollContainerRef}
            className={cn('flex flex-1 flex-col overflow-auto', 'bg-background px-0', 'scrollable')}
          >
            {/* Hotel List View */}
            {/* Hotel List View - uses scrollContainerRef for container scroll in dialog */}
            {viewState === 'list' && (
              <HotelList
                hotels={allHotels}
                onLoadMore={loadMoreHotels}
                hasMore={hasMore}
                isLoading={loadingMore}
                initialLoading={loading}
                isDialogOpen={open}
                scrollKey={`${id}`}
                onScroll={handleScroll}
                onHotelClick={handleHotelClick}
                filters={filters}
                availableFilters={availableFilters}
                loadingFilters={loadingFilters}
                applyingFilters={applyingFilters}
                activeFilterCount={activeFilterCount}
                hasFilters={hasFilters}
                onFilterChange={updateFilter}
                onClearFilters={clearFilters}
                scrollContainerRef={scrollContainerRef}
              />
            )}

            {/* Hotel Detail View */}
            {viewState === 'detail' && hotelId && (
              <HotelPage
                hotelId={hotelId}
                checkIn={metadata.check_in}
                checkOut={metadata.check_out}
                guests={metadata.guests}
                onBook={navigateToPayment}
              />
            )}

            {/* Payment View */}
            {viewState === 'payment' && rateHash && hotelId && (
              <div className="flex flex-1 overflow-auto p-4 sm:p-6">
                <PaymentForm
                  rateHash={rateHash}
                  expectedHid={parseInt(hotelId, 10)}
                  onBack={goBackFromPayment}
                  onSuccess={bookingReference => {
                    // Close dialog and navigate to booking confirmation
                    closeDialog()
                    router.push(`/booking/${bookingReference}`)
                  }}
                  prebook={prebook}
                  createBooking={createBooking}
                />
              </div>
            )}
          </div>
        </SlideFromRightDialogContent>
      </Dialog>
    </>
  )
})

DialogButton.displayName = 'DialogButton'
