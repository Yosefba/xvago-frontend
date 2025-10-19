import { useState, useCallback } from 'react';
import { ApiRate, BookingResponse } from '../../types/booking-api';

export const useBooking = () => {
    const [clientSecret, setClientSecret] = useState<string>('');
    const [paymentIntentId, setPaymentIntentId] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [bookingRef, setBookingRef] = useState<string | null>(null);

    const book = useCallback(async (rate: ApiRate) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${import.meta.env.VITE_REACT_APP_API_URL}/api/booking/book`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rate }),
            });

            if (!res.ok) {
                const body = await res.text();
                throw new Error(`Booking failed (${res.status}): ${body}`);
            }

            const { clientSecret, bookingReference, id }: BookingResponse = await res.json();
            setBookingRef(bookingReference);
            setClientSecret(clientSecret);
            setPaymentIntentId(id);
            return { clientSecret, id };
        } catch (e) {
            console.error(e);
            setError(e instanceof Error ? e.message : 'Unknown error');
            throw e;
        } finally {
            setLoading(false);
        }
    }, []);

    const reset = () => {
        setClientSecret('');
        setPaymentIntentId('');
        setError(null);
        setLoading(false);
        setBookingRef(null);
    };

    return {
        bookingRef,
        clientSecret,
        paymentIntentId,
        loading,
        error,
        book,
        reset,
    };
};
