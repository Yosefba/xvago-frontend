import type { LucideIcon } from 'lucide-react'
import { BedDouble, CalendarDays } from 'lucide-react'

export interface NavigationItem {
  title: string
  href: string
  icon: LucideIcon
  requiresAuth: boolean
  external?: boolean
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
]
