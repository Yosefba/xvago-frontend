import type { LucideIcon } from 'lucide-react'
import { CalendarDays, Heart } from 'lucide-react'

export interface NavigationItem {
  title: string
  href: string
  icon: LucideIcon
  requiresAuth: boolean
}

/**
 * Shared navigation items used across desktop and mobile sidebars
 * Note: titles are translation keys, not the actual translated text
 */
export const NAVIGATION_ITEMS: Array<NavigationItem> = [
  {
    title: 'sidebar.myBookings',
    href: '/my-bookings',
    icon: CalendarDays,
    requiresAuth: true,
  },
  {
    title: 'sidebar.myFavorites',
    href: '/my-favorites',
    icon: Heart,
    requiresAuth: true,
  },
]
