'use client';

import React, { useState, useMemo } from 'react';
import { Box, Dialog, IconButton, Slide, useMediaQuery, useTheme, DialogContent } from '@mui/material';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { TransitionProps } from '@mui/material/transitions';
import { DetailedButton } from './DetailedButton';
import { HotelList } from './HotelList';
import { SearchResultDto } from '@/types/searchResultDto';
import { RoomOccupancyConfig } from '@/types/general';
import { ArrowLeft, X } from 'lucide-react';
import { useHotelsDialog } from '@/hooks/useHotelsDialog';
import { useBooking } from '@/hooks/useBooking';
import HotelPage from '../HotelPage/HotelPage';
import { PaymentForm } from '../PaymentForm';

interface SearchMetadata {
  component: '60ca7d1876f175e9e61c55003b551cb8';
  text: string;
  check_in: string;
  check_out: string;
  destination: string;
  guests: RoomOccupancyConfig;
  numberOfNights: number;
  numberOfGuests: number;
  summery: string;
  hotel_name?: string;
  destinationPhoto?: {
    previewURL: string;
    webformatURL: string;
    largeImageURL: string;
  };
}

interface DialogButtonProps {
  id: string;
  data: SearchResultDto;
  metadata: SearchMetadata;
}

const SlideFromRight = React.forwardRef(function SlideFromRight(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="left" ref={ref} {...props} />;
});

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
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const chatId = params?.chatId as string | undefined;
  const theme = useTheme();
  const [showHeader, setShowHeader] = useState(true);
  const dialogContentRef = React.useRef<HTMLDivElement>(null);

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
  });

  // Get rateHash from URL for payment view
  const rateHash = searchParams.get('rateHash');

  // Payment flow hooks
  const { prebook, createBooking } = useBooking();

  // Use allHotels from hook so it updates when data is fetched, fallback to initial data
  const firstImage =
    metadata.destinationPhoto?.webformatURL ||
    allHotels?.[0]?.images?.[0]?.replace('{size}', '320x175') ||
    data?.hotels?.[0]?.images?.[0]?.replace('{size}', '320x175') ||
    '';

  const dialogTitle = metadata.destination;
  const isFullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  // Simple scroll handler for header show/hide
  const handleScroll = React.useCallback((currentScrollY: number) => {
    if (currentScrollY < 10) {
      setShowHeader(true);
    } else if (currentScrollY > 100) {
      setShowHeader(false);
    }
  }, []);

  // Handle hotel card click
  const handleHotelClick = React.useCallback(
    (hid: number) => {
      navigateToHotelDetail(String(hid));
    },
    [navigateToHotelDetail],
  );

  return (
    <>
      <DetailedButton
        photoPath={firstImage}
        onOpen={openDialog}
        label={metadata.text}
        checkIn={metadata.check_in}
        checkOut={metadata.check_out}
      />

      <Dialog
        open={open}
        onClose={closeDialog}
        fullScreen={isFullScreen}
        fullWidth
        maxWidth="xl"
        hideBackdrop={isFullScreen}
        TransitionComponent={SlideFromRight}
        sx={{
          '& .MuiDialog-paper': {
            overflow: 'hidden',
            height: isFullScreen ? '100%' : '100vh',
            maxHeight: isFullScreen ? '100%' : '100vh',
            borderRadius: 0,
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: { xs: 1, md: 2 },
            py: { xs: 1.5, md: 2 },
            zIndex: 10,
            pointerEvents: 'none',
            transform: showHeader ? 'translateY(0)' : 'translateY(-100%)',
            opacity: showHeader ? 1 : 0,
            transition: 'transform 0.3s ease-in-out, opacity 0.3s ease-in-out',
          }}
        >
          {/* Back button for detail/payment views */}
          {viewState !== 'list' && (
            <IconButton
              onClick={viewState === 'payment' ? goBackFromDetail : goBackFromDetail}
              sx={{
                pointerEvents: 'auto',
                backgroundColor: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(8px)',
                color: 'text.primary',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: 2,
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  borderColor: 'rgba(0, 0, 0, 0.12)',
                  boxShadow: 3,
                },
              }}
            >
              <ArrowLeft size={20} />
            </IconButton>
          )}

          {/* Placeholder for list view */}
          {viewState === 'list' && <Box sx={{ width: 40, height: 40 }} />}

          {/* Title */}
          <Box
            sx={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(8px)',
              px: 2.5,
              py: 0.75,
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
              maxWidth: { xs: '60%', sm: '50%', md: '40%' },
            }}
          >
            <Box
              component="span"
              sx={{
                fontSize: { xs: '0.875rem', sm: '0.9375rem' },
                fontWeight: 500,
                color: 'text.primary',
                letterSpacing: '0.01em',
                display: 'block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                textAlign: 'center',
              }}
            >
              {viewState === 'payment' ? 'Payment' : viewState === 'detail' ? 'Hotel Details' : dialogTitle}
            </Box>
          </Box>

          {/* Close button */}
          <IconButton
            onClick={closeDialog}
            sx={{
              pointerEvents: 'auto',
              backgroundColor: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(8px)',
              color: 'text.primary',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 2,
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: 'rgba(0, 0, 0, 0.12)',
                boxShadow: 3,
              },
            }}
          >
            <X size={20} />
          </IconButton>
        </Box>

        <DialogContent
          ref={dialogContentRef}
          sx={{
            px: { xs: 0 },
            py: 0,
            flex: 1,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'background.default',
          }}
          className="scrollable"
        >
          {/* Hotel List View */}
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
          {viewState === 'payment' && rateHash && (
            <Box
              sx={{
                flex: 1,
                overflow: 'auto',
                p: { xs: 2, sm: 3 },
              }}
            >
              <PaymentForm
                rateHash={rateHash}
                onBack={goBackFromPayment}
                onSuccess={bookingReference => {
                  // Close dialog and navigate to booking confirmation
                  closeDialog();
                  router.push(`/booking/${bookingReference}`);
                }}
                prebook={prebook}
                createBooking={createBooking}
              />
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
});

DialogButton.displayName = 'DialogButton';
