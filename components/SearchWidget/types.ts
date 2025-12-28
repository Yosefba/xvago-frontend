import type { RoomOccupancyConfig } from '@/types/general'
import type { SearchOption } from '@/types/search'

export type TabId = 0 | 1 | 2
export type TabName = 'destination' | 'dates' | 'guests'

export interface TabConfig {
  id: TabId
  name: TabName
  label: string
  caption: string
}

export interface SizeConfig {
  height: number
  showIcons: boolean
  showCaptions: boolean
  fontSize: string
  captionFontSize: string
  iconSize: number
  padding: number
  borderRadius: number
  searchButtonSize: number
}

export type WidgetSize = 'large' | 'medium' | 'compact' | 'mobile-compact'

export interface DateRange {
  checkIn: Date | null
  checkOut: Date | null
}

export interface SearchWidgetState {
  activeTab: TabId | null
  inputValue: string
  selectedDestination: SearchOption | null
  dateRange: DateRange
  occupancy: RoomOccupancyConfig
}

export const TAB_CONFIGS: TabConfig[] = [
  { id: 0, name: 'destination', label: 'Destination', caption: 'Where to?' },
  { id: 1, name: 'dates', label: 'Dates', caption: 'Check in - Check out' },
  { id: 2, name: 'guests', label: 'Guests', caption: 'Rooms & Guests' },
]
