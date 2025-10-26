import React from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, IconButton, Slide, useMediaQuery, useTheme } from '@mui/material';
import { ArrowBack, Close as CloseIcon } from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import { TransitionProps } from '@mui/material/transitions';
import { DetailedButton } from './DetailedButton';
import { HotelList } from './HotelList';
import { PaymentFormWrapper } from './PaymentFormWrapper';
import HotelPage from '../HotelPage/HotelPage';
import { LoadingOverlay } from '../common/LoadingOverlay';
import { useBooking } from '../hooks/useBooking';
import { useHotelsDialog } from '../hooks/useHotelsDialog';
import { SearchResultDto } from '../../types/searchResultDto';
import { RoomOccupancyConfig } from '../../types/general';
import { theme } from '../../theme/chatTheme';

interface SearchMetadata {
  text: string;
  destination: string;
  check_in: string;
  check_out: string;
  guests: RoomOccupancyConfig;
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
  } = useHotelsDialog({ chatId, messageId, id, metadata, initialData: data });

  const { prebookId, clientSecret, loading: bookingLoading, error: bookingError, prebook, initializePayment, bookingRef } = useBooking();

  const [showHeader, setShowHeader] = React.useState(true);
  const lastScrollYRef = React.useRef(0);
  const dialogContentRef = React.useRef<HTMLDivElement>(null);

  const handleClose = () => {
    closeDialog();
    setSelectedHotel(null);
  };

  const handleBack = isPaymentPage ? goBackFromPayment : goBackFromDetail;

  const firstImage = (allHotels?.length > 0 ? allHotels : data?.hotels)?.[0]?.images?.[0] ?? '';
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

  // Initialize payment when navigating to payment page
  React.useEffect(() => {
    if (isPaymentPage && prebookId && !clientSecret) {
      initializePayment(prebookId).catch((err) => {
        console.error('Failed to initialize payment:', err);
      });
    }
  }, [isPaymentPage, prebookId, clientSecret, initializePayment]);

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
        maxWidth="lg"
        hideBackdrop={isFullScreen}
        TransitionComponent={SlideFromRight}
        sx={{
          '& .MuiDialog-paper': {
            overflow: 'hidden',
            height: isFullScreen ? '100%' : '100vh',
            maxHeight: isFullScreen ? '100%' : '100vh',
            borderRadius: 0,
            backgroundColor: '#fafbfc',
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
            py: 1.5,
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
                color: 'text.secondary',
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
              <ArrowBack fontSize="small" />
            </IconButton>
          ) : (
            <Box sx={{ width: 40 }} />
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
                color: 'text.secondary',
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

          <IconButton
            onClick={handleClose}
            sx={{
              pointerEvents: 'auto',
              backgroundColor: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(8px)',
              color: 'text.secondary',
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
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <DialogContent
          ref={dialogContentRef}
          sx={{
            p: { xs: 0 },
            flex: 1,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
          }}
          className="scrollable"
        >
          {/* <LoadingOverlay open={bookingLoading || loading} /> */}

          {!hotelId && (
            <HotelList
              hotels={allHotels}
              onLoadMore={loadMoreHotels}
              hasMore={hasMore}
              isLoading={loadingMore}
              isDialogOpen={open}
              scrollKey={`${chatId}-${messageId}`}
              onScroll={handleScroll}
            />
          )}

          {hotelId && !isPaymentPage && (
            <HotelPage
              onBack={goBackFromDetail}
              onBook={prebook}
              onPaymentReady={navigateToPayment}
              checkIn={metadata.check_in}
              checkOut={metadata.check_out}
              guests={metadata.guests}
            />
          )}

          {hotelId && isPaymentPage && (
            <>
              {!clientSecret && bookingLoading && (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '400px',
                  }}
                >
                  <LoadingOverlay open={true} />
                </Box>
              )}
              {clientSecret && (
                <PaymentFormWrapper clientSecret={clientSecret} onBack={goBackFromPayment} onSuccess={handleClose} bookingRef={bookingRef} />
              )}
            </>
          )}
        </DialogContent>

        {!hotelId && !clientSecret && !allHotels?.length && (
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

      {bookingError && <Box sx={{ mt: 2, color: 'error.main', textAlign: 'center' }}>{bookingError}</Box>}
    </>
  );
});
