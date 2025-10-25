import React from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Slide, useMediaQuery, useTheme } from '@mui/material';
import { ArrowBack, Close as CloseIcon } from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import { TransitionProps } from '@mui/material/transitions';
import { DetailedButton } from './DetailedButton';
import { HotelList } from './HotelList';
import { PaymentFormWrapper } from './PaymentFormWrapper';
import HotelDetail from '../HotelPage/HotelDetail';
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
    setSelectedHotel,
    loadMoreHotels,
    loadingMore,
    hasMore,
  } = useHotelsDialog({ chatId, messageId, id, metadata, initialData: data });

  const { clientSecret, loading: bookingLoading, error: bookingError, book, bookingRef } = useBooking();

  const handleClose = () => {
    closeDialog();
    setSelectedHotel(null);
  };

  const handleBack = clientSecret ? goBackFromPayment : goBackFromDetail;

  const firstImage = (allHotels?.length > 0 ? allHotels : data?.hotels)?.[0]?.images?.[0] ?? '';
  const dialogTitle = selectedHotel?.hotel?.name || metadata.destination;
  const isFullScreen = useMediaQuery(useTheme().breakpoints.down('sm'));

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
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: { xs: 0, md: 2 },
            py: 0,
          }}
          variant="h6"
          fontWeight={600}
        >
          {hotelId ? (
            <IconButton onClick={handleBack} sx={{ color: theme => theme.palette.primary.main }}>
              <ArrowBack />
            </IconButton>
          ) : (
            <Box sx={{ width: 40 }} />
          )}

          {dialogTitle}

          <IconButton onClick={handleClose} sx={{ color: 'common.white' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent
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
            />
          )}

          {hotelId && !clientSecret && (
            <HotelDetail
              onBack={goBackFromDetail}
              onBook={book}
              checkIn={metadata.check_in}
              checkOut={metadata.check_out}
              guests={metadata.guests}
            />
          )}

          {hotelId && clientSecret && (
            <PaymentFormWrapper clientSecret={clientSecret} onBack={goBackFromPayment} onSuccess={handleClose} bookingRef={bookingRef} />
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
