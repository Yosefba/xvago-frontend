import type { CurrencySource, SupportedCurrency } from '@/lib/currency/constants'

export interface RoomAvailabilityDto {
  roomsAvailable: RoomDto[]
  effectiveCurrency?: SupportedCurrency
  currencySource?: CurrencySource
}

export interface RoomDto {
  roomName: string
  rates: RateDto[]
  images: string[]
  bathroom: string
  /** Room amenities (original values) */
  roomAmenities: string[]
  /** Translated room amenities for display */
  showRoomAmenities: Array<{ value: string; name: string }>
}

export interface RateDto {
  hash: string
  allotment: number
  bedding: string
  net: string
  /** Meal plan for this rate (e.g. "nomeal", "breakfast", "all_inclusive"). */
  meal: string
  /** Translated meal plan for display */
  showMeal: string
  /** Whether this rate has free cancellation. */
  freeCancellation: boolean
  /** Detailed cancellation policy information. */
  cancellationPolicy: CancellationPolicyDto
  /** Whether child meals are not included in this rate. */
  noChildMeal: boolean
  /** Taxes not included in the price */
  taxesNotIncluded: TaxNotIncluded[]
}

export interface TaxNotIncluded {
  name: string
  amount: string
  currency: string
}

/** Frontend-friendly cancellation policy details */
export interface CancellationPolicyDto {
  /** ISO datetime string until when free cancellation is available, or null if non-refundable */
  freeCancellationBefore: string | null
  /** List of cancellation penalty periods */
  policies: CancellationPolicyPeriod[]
}

/** Individual cancellation policy period with charges */
export interface CancellationPolicyPeriod {
  /** ISO datetime when this policy starts (null = from now) */
  startAt: string | null
  /** ISO datetime when this policy ends (null = until check-in) */
  endAt: string | null
  /** Amount charged in the display currency */
  chargeAmount: string
  /** Currency code for the charge */
  currencyCode: string
}
