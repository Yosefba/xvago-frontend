import { useEffect, useMemo, useRef, useState } from 'react';
import { getHotelDetails, getHotels } from '../../api/hotelApi';
import { getHotelDetailsResponse, GetHotelsResponse } from '../../types/responses';
import { useNavigate, useParams } from 'react-router-dom';
import { ApiHotels } from '../../types/booking-api';

interface DialogButtonProps {
    id: string;
    data: ApiHotels;
    metadata: any;
}

// ---- custom hook ---------------------------------------------------------
export function useHotelsDialog({
    chatId,
    messageId,
    id,
    metadata,
    initialData,
}: {
    chatId: string | undefined;
    messageId: string | undefined;
    id: string;
    metadata: DialogButtonProps['metadata'];
    initialData: GetHotelsResponse;
}) {
    const open = useMemo(() => messageId === id, [messageId, id]);
    const navigate = useNavigate();
    const { hotelId } = useParams<{ hotelId?: string }>();
    const [fetchedData, setFetchedData] = useState<GetHotelsResponse>(initialData);
    const [selectedHotel, setSelectedHotel] = useState<getHotelDetailsResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const lastOpenedHotelRef = useRef<string | undefined>(undefined);
    // – fetch hotels only once when we first open the dialog -----------------
    useEffect(() => {
        if (!open || fetchedData?.hotels?.length) return;

        let abort = false;
        setLoading(true);
        getHotels(metadata)
            .then(r => !abort && setFetchedData(r.data))
            .catch(err => console.error('fetch hotels', err))
            .finally(() => !abort && setLoading(false));

        return () => {
            abort = true;
        };
    }, [open, fetchedData?.hotels?.length, metadata]);

    // – fetch a specific hotel when URL contains a hotelId --------------------
    useEffect(() => {
        if (!open || !hotelId) {
            setSelectedHotel(null);
            return;
        }

        if (hotelId === lastOpenedHotelRef.current){
            return;
        }

        const hotelCode = Number(hotelId);
        if (Number.isNaN(hotelCode) || !fetchedData.checkIn || !fetchedData.checkOut) return;

        let abort = false;
        setLoading(true);
        getHotelDetails({
            hotelCode,
            checkIn: fetchedData.checkIn,
            checkOut: fetchedData.checkOut,
        })
            .then(r => !abort && setSelectedHotel(r))
            .catch(err => console.error('fetch hotel details', err))
            .finally(() => !abort && setLoading(false));

        return () => {
            abort = true;
        };
    }, [open, hotelId, fetchedData]);

    const openDialog = () => {
        const prev = lastOpenedHotelRef.current;
        navigate(`/chats/${chatId}/${id}`);
        if (prev) navigate(`/chats/${chatId}/${id}/${prev}`, { replace: false });
    };

    const closeDialog = () => {
        lastOpenedHotelRef.current = hotelId; // no re‑render
        navigate(`/chats/${chatId}`);
    };

    const goBackFromDetail = () => navigate(-1);
    const goBackFromPayment = () => 1; // from useBooking hook

    return {
        open,
        loading,
        fetchedData,
        selectedHotel,
        openDialog,
        closeDialog,
        goBackFromDetail,
        goBackFromPayment,
        setSelectedHotel,
    };
}
