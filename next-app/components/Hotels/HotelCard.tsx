'use client';

import { memo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wifi, Car, Utensils, Accessibility } from 'lucide-react';
import { HotelDto } from '@/lib/api/hotels';
import HotelImageGallery from './HotelImageGallery';
import { useFavorites } from '@/contexts/FavoritesContext';

interface HotelCardProps {
  hotel: HotelDto;
  onClick: (hid: number) => void;
}

export const HotelCard = memo(
  function HotelCard({ hotel, onClick }: HotelCardProps) {
    const { isFavorite, toggleFavorite } = useFavorites();

    const handleToggleFavorite = async () => {
      await toggleFavorite(hotel.hid);
    };

    const getAmenityIcon = (amenity: string) => {
      switch (amenity) {
        case 'wifi':
          return <Wifi size={16} />;
        case 'parking':
          return <Car size={16} />;
        case 'restaurant':
          return <Utensils size={16} />;
        case 'accessible':
          return <Accessibility size={16} />;
        default:
          return null;
      }
    };

    return (
      <Card className="flex flex-col md:flex-row mb-2 mx-1 py-0 h-auto md:h-80 bg-gradient-to-b from-white to-gray-50 transition-all duration-300 ease-in-out relative overflow-hidden rounded-3xl border gap-0 shadow-xs">
        <HotelImageGallery hotel={hotel} isFavorite={isFavorite(hotel.hid)} onToggleFavorite={handleToggleFavorite} />

        <div className="flex flex-col flex-1 min-w-0">
          <CardContent className="flex-1 p-4 pb-0">
            {/* Header section with stars, name, and address */}
            <div className="flex flex-col sm:flex-row justify-between items-start mb-3 gap-2 sm:gap-0">
              <div className="flex-1 min-w-0">
                {/* Star rating */}
                <div className="flex items-center gap-0.5 mb-1">
                  {[...Array(hotel.starRating)].map((_, i) => (
                    <span
                      key={i}
                      className="text-orange-500 text-base sm:text-lg"
                      style={{ textShadow: '0 1px 2px rgba(59, 130, 246, 0.3)' }}
                    >
                      ★
                    </span>
                  ))}
                </div>

                {/* Hotel name */}
                <h3 className="font-bold text-slate-900 text-xl mb-1 tracking-tight">{hotel.name}</h3>

                {/* Address */}
                <p className="text-sm text-slate-500 mb-0.5">{hotel.address}</p>

                {/* Distance */}
                {hotel.distanceToCenter && (
                  <p className="text-sm text-slate-400">
                    {hotel.distanceToCenter < 1000
                      ? `${hotel.distanceToCenter}m from city center`
                      : `${(hotel.distanceToCenter / 1000).toFixed(1)}km from city center`}
                  </p>
                )}
              </div>

              {/* Review section (placeholder) */}
              <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start w-full sm:w-auto sm:ml-2 gap-1 sm:gap-0.5">
                <div className="flex items-center gap-0.5 mb-0.5">
                  <div className="flex gap-0.5">{/* Review scores placeholder */}</div>
                </div>
                <p className="text-sm font-semibold mb-0.5 text-slate-500">{/* Review count placeholder */}</p>
              </div>
            </div>

            {/* Amenities/Features */}
            <div className="mb-3 flex gap-1.5 flex-wrap">
              {hotel.features.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-center gap-0.5 text-blue-500 bg-blue-500/8 px-2.5 py-1.5 rounded-lg transition-all duration-200 hover:bg-blue-500/12 hover:-translate-y-px"
                >
                  {getAmenityIcon(feature)}
                </div>
              ))}
            </div>
          </CardContent>

          {/* Room details and pricing section */}
          <div className="flex flex-col lg:flex-row border-t border-slate-200/60 mt-auto">
            {/* Room details */}
            <div className="flex-1 p-4 lg:border-r border-slate-200/60 border-b lg:border-b-0">
              <p className="text-sm font-bold mb-1 text-slate-900 capitalize">{hotel.showRoomName}</p>
              <p className="text-sm text-slate-500 mb-1 capitalize">{hotel.showBeddingType}</p>
              {hotel.showMeal && (
                <div className="flex items-center gap-1 text-green-600 mb-1">
                  <Utensils size={14} />
                  <p className="text-sm font-medium">{hotel.showMeal}</p>
                </div>
              )}
              {hotel.freeCancellation && <p className="text-sm text-green-600 font-medium">✓ Free Cancellation</p>}
            </div>

            {/* Pricing and CTA */}
            <div className="w-full lg:w-52 p-4 flex flex-row sm:flex-col items-center sm:items-end justify-between gap-3 sm:gap-2">
              <div className="text-left sm:text-right">
                <h4 className="text-xl font-bold mb-0.5 text-slate-900 tracking-tight">
                  {hotel.showCurrency} {hotel.showPrice}
                </h4>
                <p className="text-xs text-slate-500 font-medium">{/* Price details placeholder */}</p>
              </div>
              <Button
                onClick={() => onClick(hotel.hid)}
                className="rounded-2xl px-5 py-5 sm:px-6 font-semibold text-sm sm:text-base w-auto sm:w-full transition-all duration-200"
              >
                Show all rooms
              </Button>
            </div>
          </div>
        </div>
      </Card>
    );
  },
  (prevProps, nextProps) => {
    // Only re-render if the hotel ID changes
    return prevProps.hotel.hid === nextProps.hotel.hid;
  },
);
