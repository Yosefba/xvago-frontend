export interface RoomAvailabilityDto {
  roomsAvailable: RoomDto[]
}

export interface RoomDto {
  roomName: string
  rates: RateDto[]
  images: string[]
  bathroom: string
  roomAmenities: string[]
  showRoomAmenities: Array<{ value: string; name: string }>
}

export interface RateDto {
  hash: string
  allotment: number
  bedding: string
  net: string
  meal: string
  showMeal: string
  freeCancellation: boolean
  cancellationPolicy: CancellationPolicyDto
  noChildMeal: boolean
  taxesNotIncluded: TaxNotIncluded[]
}

export interface TaxNotIncluded {
  name: string
  amount: string
  currency: string
}

export interface CancellationPolicyDto {
  freeCancellationBefore: string | null
  policies: CancellationPolicyPeriod[]
}

export interface CancellationPolicyPeriod {
  startAt: string | null
  endAt: string | null
  chargeAmount: string
  currencyCode: string
}
