import { Box, Grid } from '@mui/material';
import { memo, useCallback } from 'react';
import HotelCard from '../HotelCard/HotelCard';
import { EnrichedApiHotel } from '../../types/booking-api';

export interface HotelListProps {
  hotels: EnrichedApiHotel[];
  onSelect: (hotel: EnrichedApiHotel) => void;
}

/**
 * Renders the grid of hotels. The component is memoised because the
 * `hotels` array is usually static for a given dialog instance.
 */
export const HotelList = memo(function HotelList({
  hotels,
  onSelect,
}: HotelListProps) {
  const handleClick = useCallback(
    (hotel: EnrichedApiHotel) => () => onSelect(hotel),
    [onSelect],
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
        p: 2,
      }}
    >
      {hotels?.map((hotel) => (
        <HotelCard
          key={hotel.name}
          name={hotel.name}
          address={hotel.address.content}
          image={hotel.image?.path ?? ''}
          categoryCode={hotel.categoryCode}
          minRate={hotel.minRate}
          currency={hotel.currency}
          amenities={[]} // you can pass actual amenities here if you have them
          onClick={handleClick(hotel)}
        />
      ))}
    </Box>
  );
});
