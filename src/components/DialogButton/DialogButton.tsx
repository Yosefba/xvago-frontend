import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Slide,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useState, useCallback, useEffect, useRef } from 'react';
import { DetailedButton as DetailButton } from './DetailedButton';
import { HotelList } from './HotelList';
import { PaymentFormWrapper } from './PaymentFormWrapper';
import HotelDetail from '../HotelDetail/HotelDetail';
import { LoadingOverlay } from '../common/LoadingOverlay';
import { useBooking } from '../hooks/useBooking';
import { ApiHotels, ApiRate, Room } from '../../types/booking-api';
import { ArrowBack } from '@mui/icons-material';
import { getHotelDetails, getHotels } from '../../api/hotelApi';
import { useNavigate, useParams } from 'react-router-dom';
import React from 'react';
import { TransitionProps } from '@mui/material/transitions';
import { getHotelDetailsResponse, GetHotelsResponse } from '../../types/responses';
import { useHotelsDialog } from '../hooks/useHotelsDialog';

interface DialogButtonProps {
    id: string;
    data: ApiHotels;
    metadata: any;
}

const SlideFromRight = React.forwardRef(function SlideFromRight(
    props: TransitionProps & { children: React.ReactElement },
    ref: React.Ref<unknown>,
) {
    return <Slide direction="left" ref={ref} {...props} />; // ← enters from the right edge
});

export const DialogButton = (props: DialogButtonProps) => {
    const { id, data, metadata } = props;
  const { chatId, messageId } = useParams<{
    chatId: string;
    messageId: string;
  }>();

  const {
    open,
    loading,
    fetchedData,
    selectedHotel,
    openDialog,
    closeDialog,
    goBackFromDetail,
    goBackFromPayment,
    setSelectedHotel,
  } = useHotelsDialog({ chatId, messageId, id, metadata, initialData: data as any });

  // --------------------------------------------------------------
  // Booking logic (unchanged, but now lives directly in the component
  // --------------------------------------------------------------
  const {
    clientSecret,
    loading: bookingLoading,
    error: bookingError,
    book,
    reset: resetBooking,
    bookingRef,
  } = useBooking();

  // -----------------------------------------------------------------
  // UI state that really belongs here (room/rate selection)
  // -----------------------------------------------------------------
  const [selectedRoom, setSelectedRoom] = useState<Room | undefined>();
  const [selectedRate, setSelectedRate] = useState<ApiRate | undefined>();

  const handleClose = () => {
    closeDialog();
    setSelectedHotel(null); // make sure we clear the detail view
  };

  const handleBack = clientSecret ? goBackFromPayment : goBackFromDetail;

  // -----------------------------------------------------------------
  // Derived values (pure, inexpensive)
  // -----------------------------------------------------------------
  const firstImage = fetchedData?.hotels?.[0]?.image?.path ?? '';
  const dialogTitle = typeof metadata.destination === 'string' ? metadata.destination : 'Booking';

  // --------------------------------------------------------------
  // Render
  // --------------------------------------------------------------
  return (
    <>
      <DetailButton
        photoPath={firstImage}
        onOpen={openDialog}
        label={metadata.text}
        checkIn={fetchedData?.checkIn}
        checkOut={fetchedData?.checkOut}
      />

      <Dialog
        open={open}
        onClose={handleClose}
        fullScreen={useMediaQuery(useTheme().breakpoints.down('sm'))}
        fullWidth
        maxWidth="lg"
        TransitionComponent={SlideFromRight}
        sx={{ '& .MuiDialog-paper': { overflow: 'hidden' } }}
      >
        <DialogTitle
          sx={{
            backgroundColor: theme => theme.palette.background.default,
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2,
            py: 0,
            color: theme => theme.palette.primary.main,
            borderBottom: theme => `1px solid ${theme.palette.divider}`,
          }}
        >
          {selectedHotel && (
            <IconButton onClick={handleBack} sx={{ color: theme => theme.palette.primary.main }}>
              <ArrowBack />
            </IconButton>
          )}
          <Typography variant="h6">{dialogTitle}</Typography>
          <IconButton onClick={handleClose} sx={{ color: 'common.white' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: { xs: 0, sm: 2 } }}>
          <LoadingOverlay open={bookingLoading || loading} />

          {/* 1️⃣ Hotel list */}
          {!selectedHotel && <HotelList hotels={fetchedData?.hotels} />}

          {/* 2️⃣ Hotel detail */}
          {selectedHotel && !clientSecret && (
            <HotelDetail
              hotelDetails={selectedHotel}
              onBack={goBackFromDetail}
              onBook={book}
              selectedRate={selectedRate}
              setSelectedRate={setSelectedRate}
              selectedRoom={selectedRoom}
              setSelectedRoom={setSelectedRoom}
            />
          )}

          {/* 3️⃣ Stripe payment */}
          {selectedHotel && clientSecret && (
            <PaymentFormWrapper
              clientSecret={clientSecret}
              onBack={goBackFromPayment}
              onSuccess={handleClose}
              bookingRef={bookingRef}
            />
          )}
        </DialogContent>

        {/* Footer – only when nothing else is rendered (kept for future actions) */}
        {!selectedHotel && !clientSecret && !fetchedData?.hotels?.length && (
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

      {/* Simple error toast */}
      {bookingError && (
        <Box sx={{ mt: 2, color: 'error.main', textAlign: 'center' }}>{bookingError}</Box>
      )}
    </>
  );
};