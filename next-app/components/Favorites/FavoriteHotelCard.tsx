'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Star, Heart, MapPin } from 'lucide-react';
import { FavoriteHotel } from '../../lib/api/favorites';
import { useFavorites } from '../../contexts/FavoritesContext';
import { useRouter } from 'next/navigation';

interface FavoriteHotelCardProps {
  favorite: FavoriteHotel;
  onRemove: () => void;
}

export function FavoriteHotelCard({ favorite, onRemove }: FavoriteHotelCardProps) {
  const { toggleFavorite } = useFavorites();
  const router = useRouter();
  const { hotel } = favorite;

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await toggleFavorite(hotel.hid);
    onRemove();
  };

  const handleCardClick = () => {
    router.push(`/hotels/${hotel.hid}`);
  };

  return (
    <Card
      className="flex flex-col cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] h-full hover:shadow-lg overflow-hidden group pt-0"
      onClick={handleCardClick}
    >
      <div className="relative w-full aspect-[5/3] flex-shrink-0 overflow-hidden">
        <img
          src={hotel.mainImage?.replace('{size}', 'x500') || hotel.images[0]?.replace('{size}', 'x500')}
          alt={hotel.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={handleToggleFavorite}
                variant="secondary"
                size="icon"
                className="absolute top-3 right-3 w-10 h-10 backdrop-blur-sm transition-all duration-200 hover:scale-110 z-10 rounded-full shadow-md"
                aria-label="Remove from favorites"
              >
                <Heart className="h-5 w-5 fill-destructive text-destructive" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Remove from favorites</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <CardContent className="flex-1 p-4 my-0 py-0 flex flex-col justify-between min-h-0">
        <div className="flex-1 min-h-0 space-y-2">
          {hotel.starRating > 0 && (
            <div className="flex items-center gap-0.5">
              {[...Array(hotel.starRating)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400" />
              ))}
            </div>
          )}

          <h3 className="text-lg font-semibold text-foreground line-clamp-2 leading-snug">{hotel.name}</h3>

          <div className="space-y-1">
            <div className="flex items-start gap-1.5">
              <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground line-clamp-2 flex-1">{hotel.address}</p>
            </div>

            {hotel.region && (
              <p className="text-sm text-muted-foreground line-clamp-1 pl-5">
                {hotel.region.name}, {hotel.region.countryCode}
              </p>
            )}
          </div>
        </div>

        <div className="pt-3 mt-auto flex justify-end">
          <p className="text-xs text-muted-foreground">
            Added{' '}
            {new Date(favorite.favoritedAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
