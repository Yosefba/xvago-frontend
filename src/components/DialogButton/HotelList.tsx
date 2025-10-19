import { Box } from '@mui/material';
import { memo, useCallback } from 'react';
import HotelCard from '../HotelCard/HotelCard';
import { HotelListItem } from '../../types/responses';
import { useNavigate } from 'react-router-dom';

export interface HotelListProps {
    hotels: HotelListItem[];
}

/**
 * Renders the grid of hotels. The component is memoised because the
 * `hotels` array is usually static for a given dialog instance.
 */
export const HotelList = memo(function HotelList({ hotels }: HotelListProps) {
    const navigate = useNavigate();

    const handleClick = useCallback(
        (code: number) => {
            navigate(`./${code}`);
        },
        [navigate],
    );
    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(1, 1fr)',
                    md: 'repeat(1, 1fr)',
                },
                gap: 2,
            }}
        >
            {hotels?.map(hotel => (
                <HotelCard key={hotel.name} hotel={hotel} onClick={handleClick} />
            ))}
        </Box>
    );
});
