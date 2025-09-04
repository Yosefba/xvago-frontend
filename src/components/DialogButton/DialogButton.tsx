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
import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { DetailedButton as DetailButton } from './DetailedButton';
import { HotelList } from './HotelList';
import { PaymentFormWrapper } from './PaymentFormWrapper';
import HotelDetail from '../HotelDetail/HotelDetail';
import { LoadingOverlay } from '../common/LoadingOverlay';
import { useBooking } from '../hooks/useBooking';
import { ApiHotels, ApiRate, EnrichedApiHotel, Room } from '../../types/booking-api';
import { ArrowBack } from '@mui/icons-material';
import { getHotels } from '../../api/hotelApi';
import { useNavigate, useParams } from 'react-router-dom';
import React from 'react';
import { TransitionProps } from '@mui/material/transitions';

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

export const DialogButton = ({ id, data, metadata }: DialogButtonProps) => {
    // -------------------------------------------------------------------------
    // Local UI state
    // -------------------------------------------------------------------------
    const navigate = useNavigate();
    const { chatId, messageId } = useParams();

    const { text: buttonText, destination } = metadata;
    const [open, setOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState<Room | undefined>(undefined);
    const [selectedRate, setSelectedRate] = useState<ApiRate | undefined>(undefined);
    const [selectedHotel, setSelectedHotel] = useState<EnrichedApiHotel | null>(null);
    const [fetchedData, setFetchedData] = useState<ApiHotels>(data);

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm')); // or 'md' depending on your breakpoint
    // -------------------------------------------------------------------------
    // Booking hook – abstracts the POST /api/booking/book call
    // -------------------------------------------------------------------------
    const {
        clientSecret,
        loading: bookingLoading,
        error: bookingError,
        book,
        reset: resetBooking,
        bookingRef,
    } = useBooking();

    const handleOpen = useCallback(() => {
        setOpen(true);
        navigate(`/chats/${chatId}/${id}`, { replace: false });
    }, []);
    const handleClose = useCallback(() => {
        navigate(-1);
        // setSelectedHotel(null);
        // resetBooking(); // clear any lingering payment state
    }, [resetBooking]);

    const handleSelectHotel = useCallback((hotel: EnrichedApiHotel) => {
        setSelectedHotel(hotel);
    }, []);

    const handleBackFromDetail = useCallback(() => {
        setSelectedHotel(null);
    }, []);

    const handleBackFromPayment = useCallback(() => {
        // Keep the hotel in view but clear the payment intent
        resetBooking();
    }, [resetBooking]);

    const handleBookingSuccess = useCallback(() => {
        // You could surface a toast/snackbar here
        handleClose();
    }, [handleClose]);

    useEffect(() => {
        const resync = async () => {
            if (!fetchedData?.hotels && open) {
                const { data: newData } = await getHotels(metadata);
                setFetchedData(newData);
                console.log('refetched', newData);
            }
        };
        resync();
    }, [open, data, fetchedData]);

    useEffect(() => {
        if (messageId && messageId === id) {
            setOpen(true);
        } else {
            setOpen(false);
        }
    }, [messageId]);
    // -------------------------------------------------------------------------
    // Derived values – keep the JSX tidy.
    // -------------------------------------------------------------------------
    const firstImagePath = fetchedData?.hotels?.at(0)?.image.path ?? '';
    const dialogTitle = typeof destination === 'string' ? destination : 'Booking';
    
    // -------------------------------------------------------------------------
    // Render
    // -------------------------------------------------------------------------
    return (
        <>
            <DetailButton
                photoPath={firstImagePath}
                onOpen={handleOpen}
                label={buttonText}
                checkIn={fetchedData?.checkIn}
                checkOut={fetchedData?.checkOut}
            />
            <Dialog
                open={open}
                onClose={handleClose}
                fullScreen={isMobile}
                fullWidth
                aria-labelledby="booking-dialog-title"
                maxWidth="lg"
                TransitionComponent={SlideFromRight}
                sx={{
                    '& .MuiDialog-paper': {
                        overflow: 'hidden',
                    },
                }}
            >
                <DialogTitle
                    id="booking-dialog-title"
                    sx={{
                        backgroundColor: theme => theme.palette.background.default,
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        px: 2,
                        py: 0,
                        color: theme => theme.palette.primary.main,
                        borderBottom: `1px solid ${theme.palette.divider}`,
                    }}
                >
                    {selectedHotel && (
                        <IconButton
                            aria-label="close"
                            onClick={clientSecret ? handleBackFromPayment : handleBackFromDetail}
                            sx={{ color: theme => theme.palette.primary.main }}
                        >
                            <ArrowBack />
                        </IconButton>
                    )}
                    <Typography variant="h6" component="div">
                        {dialogTitle}
                    </Typography>
                    <IconButton aria-label="close" onClick={handleClose} sx={{ color: 'common.white' }}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent sx={{ p: { xs: 0, sm: 2 } }}>
                    {/* Loading overlay while we create the payment intent */}
                    <LoadingOverlay open={bookingLoading} />

                    {/* ----- 1️⃣ No hotel selected – show the grid ----- */}
                    {!selectedHotel && <HotelList hotels={fetchedData?.hotels} onSelect={handleSelectHotel} />}

                    {/* ----- 2️⃣ Hotel selected but payment not started – show the details ----- */}
                    {selectedHotel && !clientSecret && (
                        <HotelDetail
                            hotel={selectedHotel}
                            onBack={handleBackFromDetail}
                            onBook={book}
                            selectedRate={selectedRate}
                            setSelectedRate={setSelectedRate}
                            selectedRoom={selectedRoom}
                            setSelectedRoom={setSelectedRoom}
                        />
                    )}

                    {/* ----- 3️⃣ Payment Intent ready – show Stripe UI ----- */}
                    {selectedHotel && clientSecret && (
                        <PaymentFormWrapper
                            clientSecret={clientSecret}
                            onBack={handleBackFromPayment}
                            onSuccess={handleBookingSuccess}
                            bookingRef={bookingRef}
                        />
                    )}
                </DialogContent>

                {/* ---------- Footer (only when there’s nothing else) ---------- */}
                {!selectedHotel && !clientSecret && !fetchedData && (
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

            {/* ---------- Optional error toast – keep it simple ---------- */}
            {bookingError && <Box sx={{ mt: 2, color: 'error.main', textAlign: 'center' }}>{bookingError}</Box>}
        </>
    );
};
