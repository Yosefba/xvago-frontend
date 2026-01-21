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

export interface TabFlexRatios {
  destination: number
  dates: number
  guests: number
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
  tabFlexRatios: TabFlexRatios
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

// Base tab configs without translations (translations should be passed as props)
export const TAB_CONFIGS: Omit<TabConfig, 'label' | 'caption'>[] = [
  { id: 0, name: 'destination' },
  { id: 1, name: 'dates' },
  { id: 2, name: 'guests' },
]
