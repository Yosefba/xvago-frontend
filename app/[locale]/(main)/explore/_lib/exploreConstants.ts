import { BedDouble, BookOpen, CalendarDays, Compass, Utensils } from 'lucide-react'

export const exploreTabs = [
  { id: 'things_to_do', label: 'Things to Do', icon: Compass, active: true },
  { id: 'stays', label: 'Stays', icon: BedDouble, active: false },
  { id: 'restaurants', label: 'Restaurants', icon: Utensils, active: false },
  { id: 'events', label: 'Events', icon: CalendarDays, active: false },
  { id: 'guides', label: 'Guides', icon: BookOpen, active: false },
] as const

export const attractionSections = [
  { id: 'overview', label: 'Overview' },
  { id: 'activities', label: 'Activities' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'location', label: 'Location' },
] as const

export const EXPLORE_PAGE_SIZE = 12
export const EXPLORE_PRODUCT_PAGE_SIZE = 8
