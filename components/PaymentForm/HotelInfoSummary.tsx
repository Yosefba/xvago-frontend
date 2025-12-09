'use client';

import React from 'react';
import { MapPin, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface HotelInfoSummaryProps {
  hotel: {
    name: string;
    address: string | null;
    starRating: number;
    image: string | null;
  };
}

export const HotelInfoSummary: React.FC<HotelInfoSummaryProps> = ({ hotel }) => {
  return (
    <Card className="border-border/60 bg-card">
      <CardHeader className="pb-4">
        <CardTitle className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Hotel Information
        </CardTitle>
      </CardHeader>
      <CardContent className="flex gap-3 sm:gap-4">
        {hotel.image && (
          <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-muted sm:h-28 sm:w-28">
            <img
              src={hotel.image.replace('{size}', 'x500')}
              alt={hotel.name}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <h3 className="text-lg font-semibold text-foreground line-clamp-2">{hotel.name}</h3>

          {hotel.starRating > 0 && (
            <div className="flex items-center gap-1 text-amber-500">
              {Array.from({ length: Math.round(hotel.starRating) }).map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-amber-500 text-amber-500" />
              ))}
              <span className="text-sm text-muted-foreground">({hotel.starRating})</span>
            </div>
          )}

          {hotel.address && (
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin className="mt-[2px] h-4 w-4 flex-shrink-0" />
              <p className="line-clamp-2">{hotel.address}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
