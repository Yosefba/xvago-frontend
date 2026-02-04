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
  component: 'hotel_search_results'
  text: string
  check_in: string
  check_out: string
  destination: string
  guests: RoomOccupancyConfig
  numberOfNights: number
  numberOfGuests: number
  summary: string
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

          <div
            ref={scrollContainerRef}
            className={cn('flex flex-1 flex-col overflow-auto', 'bg-background px-0', 'scrollable')}
          >
            {/* Sticky Header */}
            <div
              className={cn(
                'sticky top-0 z-20 flex w-full items-center justify-between',
                'px-4 md:px-8',
                'h-[var(--header-height)] shrink-0',
                'bg-background/80 border-b backdrop-blur-md'
              )}
            >
              {/* Back button for detail/payment views */}
              {viewState !== 'list' && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={viewState === 'payment' ? goBackFromPayment : goBackFromDetail}
                  className="h-10 w-10 rounded-full"
                >
                  <ArrowLeft size={20} />
                </Button>
              )}

              {/* Placeholder for list view */}
              {viewState === 'list' && <div className="h-10 w-10" />}

              {/* Title */}
              <div className="absolute left-1/2 max-w-[50%] -translate-x-1/2">
                <span className="block overflow-hidden text-center text-sm font-medium text-ellipsis whitespace-nowrap sm:text-[0.9375rem]">
                  {dialogTitle}
                </span>
              </div>

              {/* Close button */}
              {viewState === 'payment' ||
              (viewState === 'detail' && !isMobile) ||
              viewState === 'list' ? (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={closeDialog}
                  className="h-10 w-10 rounded-full"
                >
                  <X size={20} />
                </Button>
              ) : (
                <div className="h-10 w-10" />
              )}
            </div>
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
              <div className="flex flex-1 overflow-auto sm:p-6">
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
