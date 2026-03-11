import type { Destination as PopularDestinationType } from '@/lib/api/destinations'

/** Region-based destination from autocomplete API */
export interface Destination {
  id: string
  name: string
  type: string
  country_code: string
  country_name: string
  regionNameLocalized?: string
  countryNameLocalized?: string
  canonicalCountrySegment?: string
  canonicalRegionSegment?: string
}

/** Hotel from autocomplete API */
export interface Hotel {
  id: string
  hid: string
  name: string
  region_id: string
  regionName: string
}

/** Popular destination from destinations API (with image) */
export type PopularDestination = PopularDestinationType

export interface SuggestResponse {
  success: boolean
  data: {
    destinations: Destination[]
    hotels: Hotel[]
  }
}

export type SearchOption =
  | ({ type: 'destination' } & Destination)
  | ({ type: 'hotel' } & Hotel)
  | ({ type: 'popular_destination' } & PopularDestination)
