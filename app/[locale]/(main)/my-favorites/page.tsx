'use client'

import { ScrollArea } from '@/components/ui/scroll-area'
import { FavoritesList } from '../../../../components/Favorites/FavoritesList'

export default function MyFavoritesPage() {
  return (
    <ScrollArea className="text-foreground mx-auto max-w-6xl flex-1 overflow-auto px-2">
      <FavoritesList />
    </ScrollArea>
  )
}
