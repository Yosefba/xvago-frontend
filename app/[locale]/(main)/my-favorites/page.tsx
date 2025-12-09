'use client';

import { FavoritesList } from '../../../../components/Favorites/FavoritesList';

export default function MyFavoritesPage() {
  return (
    <div className="flex flex-1 overflow-hidden">
      <div className="flex-1 overflow-auto px-4 py-4 text-foreground sm:px-6 sm:py-6 md:px-8">
        <div className="mx-auto max-w-6xl">
          <FavoritesList />
        </div>
      </div>
    </div>
  );
}
