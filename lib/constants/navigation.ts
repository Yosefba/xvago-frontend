import type { LucideIcon } from 'lucide-react'
import { BedDouble, Bookmark, CalendarDays } from 'lucide-react'

export interface NavigationItem {
  title: string
  href: string
  icon: LucideIcon
  requiresAuth: boolean
  external?: boolean
  enabled?: boolean
}

/**
 * Shared navigation items used across desktop and mobile sidebars
 * Note: titles are translation keys, not the actual translated text
 */
export const NAVIGATION_ITEMS: Array<NavigationItem> = [
  {
    title: 'sidebar.staysHotels',
    href: 'https://stays.xvago.com',
    icon: BedDouble,
    requiresAuth: false,
    external: true,
  },
  {
    title: 'sidebar.myBookings',
    href: '/my-bookings',
    icon: CalendarDays,
    requiresAuth: true,
  },
  {
    title: 'sidebar.saved',
    href: '/saved',
    icon: Bookmark,
    requiresAuth: true,
    enabled: process.env.NEXT_PUBLIC_SAVED_ITEMS_ENABLED === 'true',
  },
]
