import React, { Suspense } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, IconButton, Slide, useMediaQuery, useTheme } from '@mui/material';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { TransitionProps } from '@mui/material/transitions';
import { ErrorBoundary } from 'react-error-boundary';
import { DetailedButton } from './DetailedButton';
import { HotelList } from './HotelList';
import HotelPage from '../HotelPage/HotelPage';
import { LoadingOverlay } from '../common/LoadingOverlay';
import { useBooking } from '../hooks/useBooking';
import { useHotelsDialog } from '../hooks/useHotelsDialog';
import { SearchResultDto } from '../../types/searchResultDto';
import { RoomOccupancyConfig } from '../../types/general';
import { theme } from '../../theme/chatTheme';
import { ArrowLeft, X } from 'lucide-react';
import { useSearch } from '../../context/SearchContext';

// Lazy load PaymentForm to reduce initial bundle size
const PaymentForm = React.lazy(() => import('../PaymentForm').then(mod => ({ default: mod.PaymentForm })));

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
  hotel_name?: string; // Optional: only for find_hotel_by_name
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
 * Fallback UI shown when PaymentForm encounters an error
 */
const PaymentErrorFallback = ({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      p: 4,
      textAlign: 'center',
    }}
  >
    <Box sx={{ mb: 2, fontSize: '3rem' }}>⚠️</Box>
    <Box sx={{ mb: 1, fontSize: '1.25rem', fontWeight: 600, color: 'text.primary' }}>Payment Error</Box>
    <Box sx={{ mb: 3, color: 'text.secondary', maxWidth: 400 }}>
      We encountered an error processing your payment. Please try again or go back to select a different room.
    </Box>
    <Box sx={{ display: 'flex', gap: 2 }}>
      <Button variant="outlined" onClick={resetErrorBoundary}>
        Try Again
      </Button>
    </Box>
  </Box>
);

/**
 * DialogButton is a complex component that manages hotel search results,
 * hotel details, and payment flow in a modal dialog.
 *
 * It handles three main states:
 * 1. Hotel list view (default)
 * 2. Hotel detail view (when hotelId is present)
 * 3. Payment view (when clientSecret is present)
 */
export const DialogButton = React.memo<DialogButtonProps>(({ id, data, metadata }) => {
  const { chatId, messageId, hotelId } = useParams<{
    chatId: string;
    messageId: string;
    hotelId?: string;
  }>();

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { updateSearchParams, occupancy, getCheckInString, getCheckOutString } = useSearch();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  // Store the base search params from metadata (original search)
  // This can be updated from the hotel list when pickers are added there
  const baseSearchParamsRef = React.useRef({
    checkIn: metadata.check_in ? new Date(metadata.check_in) : null,
    checkOut: metadata.check_out ? new Date(metadata.check_out) : null,
    guests: metadata.guests,
  });

  // Function to update base search params (useful for hotel list pickers in the future)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const updateBaseSearchParams = React.useCallback(
    (params: { dateRange?: { checkIn: Date | null; checkOut: Date | null }; occupancy?: RoomOccupancyConfig }) => {
      if (params.dateRange) {
        baseSearchParamsRef.current.checkIn = params.dateRange.checkIn;
        baseSearchParamsRef.current.checkOut = params.dateRange.checkOut;
      }
      if (params.occupancy) {
        baseSearchParamsRef.current.guests = params.occupancy;
      }
      // Also update the SearchContext
      updateSearchParams(params);
    },
    [updateSearchParams],
  );

  const {
    open,
    loading,
    allHotels,
    selectedHotel,
    openDialog,
    closeDialog,
    goBackFromDetail,
    goBackFromPayment,
    navigateToPayment,
    setSelectedHotel,
    loadMoreHotels,
    loadingMore,
    hasMore,
    isPaymentPage,
    // Filter-related
    filters,
    updateFilter,
    clearFilters,
    hasFilters,
    activeFilterCount,
    availableFilters,
    loadingFilters,
    applyingFilters,
  } = useHotelsDialog({ chatId, messageId, id, metadata, initialData: data });

  const { prebook, createBooking, reset } = useBooking();

  // Get rateHash from URL params or fall back to local state
  const rateHashFromUrl = searchParams.get('rateHash');
  const [localRateHash, setLocalRateHash] = React.useState<string | null>(null);
  const rateHash = rateHashFromUrl || localRateHash;

  const [showHeader, setShowHeader] = React.useState(true);
  const lastScrollYRef = React.useRef(0);
  const dialogContentRef = React.useRef<HTMLDivElement>(null);

  const handleClose = () => {
    // Reset booking state when closing dialog
    reset();
    setLocalRateHash(null);
    closeDialog();
    setSelectedHotel(null);
  };

  const handleBack = isPaymentPage
    ? () => {
        // Reset booking state when going back from payment page
        reset();
        setLocalRateHash(null);
        goBackFromPayment();
      }
    : goBackFromDetail;

  const firstImage =
    metadata.destinationPhoto?.webformatURL || ((allHotels?.length > 0 ? allHotels : data?.hotels)?.[0]?.images?.[0] ?? '');
  const dialogTitle = selectedHotel?.hotel?.name || metadata.destination;
  const isFullScreen = useMediaQuery(useTheme().breakpoints.down('sm'));

  const handleScroll = React.useCallback((currentScrollY: number) => {
    const lastScrollY = lastScrollYRef.current;

    // Show header when scrolling up or at the top
    if (currentScrollY < lastScrollY || currentScrollY < 10) {
      setShowHeader(true);
    }
    // Hide header when scrolling down (but only after scrolling past 100px)
    else if (currentScrollY > lastScrollY && currentScrollY > 100) {
      setShowHeader(false);
    }

    lastScrollYRef.current = currentScrollY;
  }, []);

  // For HotelPage and PaymentForm, attach scroll listener to DialogContent directly
  React.useEffect(() => {
    if (!hotelId) return; // Only for hotel detail and payment views

    const dialogContent = dialogContentRef.current;
    if (!dialogContent) return;

    const onScroll = () => {
      handleScroll(dialogContent.scrollTop);
    };

    dialogContent.addEventListener('scroll', onScroll, { passive: true });
    return () => dialogContent.removeEventListener('scroll', onScroll);
  }, [hotelId, handleScroll]);

  // Reset header visibility when dialog opens or hotelId changes
  React.useEffect(() => {
    setShowHeader(true);
    lastScrollYRef.current = 0;
  }, [open, hotelId]);

  // Determine the current view state for clearer conditional rendering
  const viewState = React.useMemo<'list' | 'detail' | 'payment'>(() => {
    if (hotelId && isPaymentPage && rateHash) return 'payment';
    if (hotelId) return 'detail';
    return 'list';
  }, [hotelId, isPaymentPage, rateHash]);

  // Reset to base search params when dialog opens or when navigating between views
  const resetToBaseSearch = React.useCallback(() => {
    updateSearchParams({
      dateRange: {
        checkIn: baseSearchParamsRef.current.checkIn,
        checkOut: baseSearchParamsRef.current.checkOut,
      },
      occupancy: baseSearchParamsRef.current.guests,
    });
  }, [updateSearchParams]);

  // Sync metadata with SearchContext when dialog opens
  React.useEffect(() => {
    if (open) {
      resetToBaseSearch();
    }
  }, [open, resetToBaseSearch]);

  // Track previous viewState to avoid unnecessary resets
  const prevViewStateRef = React.useRef<'list' | 'detail' | 'payment'>('list');

  // Reset search params when navigating back to list or when hotelId changes
  // This ensures that manual changes on one hotel page don't carry over to another
  React.useEffect(() => {
    const prevViewState = prevViewStateRef.current;
    prevViewStateRef.current = viewState;

    if (!open) return;

    // Only reset when:
    // 1. Switching between different hotels (hotelId changed while in detail view)
    // 2. Going back to list from detail (but NOT from payment to detail)
    if (viewState === 'list' && prevViewState === 'detail') {
      resetToBaseSearch();
    }
    // Note: We do NOT reset when going from payment to detail, preserving user's changes
  }, [hotelId, viewState, open, resetToBaseSearch]);

  // No useEffects for prebook/createBooking - PaymentFormWrapper will handle it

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
        onClose={handleClose}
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
          {hotelId ? (
            <IconButton
              onClick={handleBack}
              sx={{
                pointerEvents: 'auto',
                backgroundColor: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(8px)',
                color: 'text.primary',
                border: '1px solid',
                borderColor: 'rgba(0, 0, 0, 0.08)',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  borderColor: 'rgba(0, 0, 0, 0.12)',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                  transform: 'translateY(-1px)',
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
              }}
            >
              <ArrowLeft size={20} />
            </IconButton>
          ) : (
            <Box sx={{ width: 40, height: 40 }} />
          )}

          <Box
            sx={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(8px)',
              px: 2.5,
              py: 0.75,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'rgba(0, 0, 0, 0.08)',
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
              {dialogTitle}
            </Box>
          </Box>

          {viewState === 'payment' || (viewState === 'detail' && !isMobile) || (viewState === 'list' && isMobile) ? (
            <IconButton
              onClick={handleClose}
              sx={{
                pointerEvents: 'auto',
                backgroundColor: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(8px)',
                color: 'text.primary',
                border: '1px solid',
                borderColor: 'rgba(0, 0, 0, 0.08)',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  borderColor: 'rgba(0, 0, 0, 0.12)',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                  transform: 'translateY(-1px)',
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
              }}
            >
              <X size={20} />
            </IconButton>
          ) : (
            <Box sx={{ width: 40, height: 40 }} />
          )}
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
          }}
          className="scrollable"
        >
          {/* <LoadingOverlay open={bookingLoading || loading} /> */}

          {viewState === 'list' && (
            <HotelList
              hotels={allHotels}
              onLoadMore={loadMoreHotels}
              hasMore={hasMore}
              isLoading={loadingMore}
              initialLoading={loading}
              isDialogOpen={open}
              scrollKey={`${chatId}-${messageId}`}
              onScroll={handleScroll}
              // Filter props
              filters={filters}
              availableFilters={availableFilters}
              loadingFilters={loadingFilters}
              applyingFilters={applyingFilters}
              activeFilterCount={activeFilterCount}
              hasFilters={hasFilters}
              onFilterChange={updateFilter}
              onClearFilters={clearFilters}
              sx={{ paddingTop: { xs: 8, md: 8 } }}
              // TODO: When adding DatePicker/OccupancyPicker to HotelList in the future,
              // call updateBaseSearchParams() when user changes dates/occupancy
              // This will update the base params so changes persist across hotel navigation
            />
          )}

          {viewState === 'detail' && (
            <HotelPage
              onBack={goBackFromDetail}
              onBook={hash => {
                setLocalRateHash(hash);
                navigateToPayment(hash);
              }}
            />
          )}

          {viewState === 'payment' && hotelId && (
            <ErrorBoundary
              FallbackComponent={PaymentErrorFallback}
              onReset={() => {
                // Reset booking state when error boundary resets
                reset();
              }}
            >
              <Suspense fallback={<LoadingOverlay open={true} />}>
                <PaymentForm
                  rateHash={rateHash!} // Safe: viewState === 'payment' guarantees rateHash is not null
                  hotelId={hotelId}
                  checkIn={getCheckInString() || metadata.check_in}
                  checkOut={getCheckOutString() || metadata.check_out}
                  guests={occupancy}
                  onBack={goBackFromPayment}
                  onSuccess={bookingReference => {
                    handleClose();
                    navigate(`/booking/${bookingReference}`);
                  }}
                  prebook={prebook}
                  createBooking={createBooking}
                />
              </Suspense>
            </ErrorBoundary>
          )}
        </DialogContent>

        {viewState === 'list' && !allHotels?.length && (
          <DialogActions
            sx={{
              p: 2,
              backgroundColor: 'background.paper',
              borderTop: 1,
              borderColor: 'divider',
            }}
          >
            <Button variant="outlined" onClick={handleClose}>
              Close
            </Button>
          </DialogActions>
        )}
      </Dialog>
    </>
  );
});
