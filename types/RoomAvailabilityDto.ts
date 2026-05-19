export interface RoomAvailabilityDto {
  criteria?: unknown
  total?: number
  hotels?: unknown[]
  hotel?: unknown | null
  rooms?: RoomDto[]
  warnings?: string[]
  effectiveCurrency?: string
  currencySource?: string
}

export interface RoomDto {
  roomId?: string
  rateId?: string
  id?: string
  code?: string
  name?: string
  board?: {
    code?: string
    name?: string
  }
  price?: RoomPrice
  cancellation?: LiteCancellationPolicyDto
  raw?: unknown
  rates?: RateDto[]
  images?: string[]
  bathroom?: string
  roomAmenities?: string[]
  showRoomAmenities?: Array<{ value: string; name: string }>
}

export interface RateDto {
  roomId?: string
  id?: string
  code?: string
  name?: string
  rateId?: string
  board?: {
    code?: string
    name?: string
  }
  price?: RoomPrice
  cancellation?: LiteCancellationPolicyDto | CancellationPolicyDto
  raw?: unknown
  allotment?: number
  bedding?: string
  noChildMeal?: boolean
  taxesNotIncluded?: TaxNotIncluded[]
}

export interface RoomPrice {
  amount: number
  currency: string
}

export interface LiteCancellationPolicyDto {
  refundable?: boolean
  freeCancellationBefore?: string | null
  description?: string | null
  raw?: unknown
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
