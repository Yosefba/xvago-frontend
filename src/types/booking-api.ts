export interface BookingResponse {
  clientSecret: string;
  id: string; // payment‑intent id
  bookingReference: string;
}

export interface ApiHotels {
    checkIn: string;
    checkOut: string;
    hotels: EnrichedApiHotel[];
    total: number;
}

export interface ApiHotel {
    checkIn: string;
    checkOut: string;
    code: number;
    name: string;
    description: Content;
    exclusiveDeal: number;
    categoryCode: string;
    categoryName: string;
    destinationCode: string;
    destinationName: string;
    zoneCode: number;
    zoneName: string;
    latitude: string;
    longitude: string;
    minRate: string;
    maxRate: string;
    totalSellinRate: number;
    totalNet: number;
    pendingAmount: number;
    currency: string;
    supplier: ApiSupplier;
    clientComments: string;
    cancellationAmount: string;
    keywords: ApiKeyword[];
    reviews: ApiReview[];
    rooms: Room[];
    creditCards: ApiCreditCard[];
    paymentDataRequired: boolean;
}

export interface Room {
        status: "CONFIRMED" | "CANCELLED";
        id: number;
        code: string;
        name: string;
        supplierReference: string;
        paxes: ApiPax[];
        rates: ApiRate[];
    }

export interface EnrichedApiHotel extends ApiHotel {
    images: Image[];
    address: Address;
}

interface Address {
    number: string;
    street: string;
    content: string
}

export interface Image {
  characteristicCode: string;
  imageTypeCode: string;
  order: number;
  path: string;
  roomCode: string;
  roomType: string;
  type: ImageType;
  visualOrder: number;
  PMSRoomCode: string;
}

export interface ImageType {
  code: string;
  description: Content;
}

export interface Content {
  content: string;
  languageCode: string;
}


export interface ApiCreditCard {
    code: string;
    name: string;
}

export interface ApiReview {
    type: string;
    rate: string;
    reviewCount: number;
}

export interface ApiKeyword {
    code: number;
    rating: number;
}

export interface ApiUpselling {
    rooms: {
        status: "CONFIRMED" | "CANCELLED";
        id: number;
        code: string;
        name: string;
        supplierReference: string;
        paxes: ApiPax[];
        rates: ApiRate[];
    }
}

export interface ApiRate {
    rateKey: string;
    rateClass: string;
    rateType: "BOOKABLE" | "RECHECK";
    net: string;
    discount: string;
    discountPCT: string;
    sellingRate: string;
    hotelMandatory: boolean;
    allotment: number;
    commission: string;
    commissionVAT: string;
    commissionPCT: string;
    rateCommentsId: string;
    rateComments: string;
    packaging: boolean;
    boardCode: string;
    boardName: string;
    rooms: number;
    adults: number;
    children: number;
    childrenAges: string;
    rateup: string;
    resident: boolean;
    cancellationPolicies: ApiCancellationPolicy[];
    taxes: ApiTaxes;
    promotions: ApiPromotion[];
    offers: ApiOffer[];
    shiftRates: ApiShiftRate[];
    dailyRates: ApiDailyRate[];

}

export interface ApiDailyRate {
    offset: number;
    dailyNet: string;
    dailySellingRate: string;
}

export interface ApiShiftRate {
    rateKey: string;
    rateClass: string;
    rateType: "BOOKABLE" | "RECHECK";
    net: string;
    discount: string;
    discountPCT: string;
    sellingRate: string;
    hotelMandatory: boolean;
    allotment: number;
    commission: string;
    commissionVAT: string;
    commissionPCT: string;
    checkIn: string;
    checkOut: string;
    brand: string;
    resident: boolean;
}

export interface ApiOffer {
    code: string;
    name: string;
    amount: string;
}

export interface ApiPromotion {
    code: string;
    name: string;
    remark: string;
}

export interface ApiTaxes {
    allIncluded: boolean;
    taxScheme: "margin" | "general";
    taxes: ApiTax[];
}

export interface ApiTax {
    included: boolean;
    percent: string;
    amount: string;
    currency: string;
    type: "TAX" | "FEE" | "TAXESANDFEES";
    subType: string;
    clientAmount: string;
    clientCurrency: string;
}

export interface ApiCancellationPolicy {
    amount: string; // Penalty that will be charged for cancellations after the indicated date, represented as a monetary amount.
    from: string; // Date from which the penalties are applied in ISO 8601 format (yyyy-MM-ddTHH:mm:ssZ).
    percent: string; // Penalty that will be charged for cancellations after the indicated date, represented as a monetary amount, represented as a percentage of the total amount of the booking.
    numberOfNights: string; // Penalty that will be applied for cancellations after the indicated date, represented as a number of nights.
}

export interface ApiPax {
    roomId: number;
    type: string;
    age: number;
    name: string;
    surname: string;
}

export interface ApiSupplier {
    name: string;
    vatNumber: string;
}

export interface ApiHotelsParams  {
    stay: ApiStay;
    geolocation?: ApiGeolocation;
    filters?: ApiFilter;
    boards?: ApiBoards;
    rooms?: ApiRooms;
    dailyRate?: boolean;
    sourceMarket?: string;
    aifUse?: boolean;
    plateform?: number;
    language?: string;
    occupancies: ApiOccupancy[];
    keywords?: ApiKeywordsFilter;
    review?: ApiReviewFilter[];
    accommodations?: string[];
    inclusions?: string[];
}

export interface ApiReviewFilter {
    type: string;
    minRate?: 1 | 2 | 3 | 4 | 5;
    maxRate?: 1 | 2 | 3 | 4 | 5;
    minReviewCount?: number;
}

export interface ApiHotelsFilter {
    hotel: number[];
}

export interface ApiKeywordsFilter {
    allIncluded?: boolean;
    keywords?: number[];
}

export interface ApiOccupancy {
    rooms: number;
    adults: number;
    children: number;
    paxes?: ApiPaxAvail[];
}

export interface ApiPaxAvail {
    type: string;
    age?: number;
}

export interface ApiRooms {
    room: string[];
    included: boolean;
}

export interface ApiBoards {
    board: string[];
    included: boolean;
}

export interface ApiFilter {
    maxHotels?: number;
    maxRooms?: number;
    minRate?: string;
    maxRate?: string;
    maxRatesPerRoom?: number;
    minCategory?: number;
    maxCategory?: number;
    contract?: string;
}

export interface ApiGeolocation {
    longitude: string;
    latitude: string;
    radius?: string;
    unit?: 'km' | 'mi';
    secondaryLatitude?: string;
    secondaryLongitude?: string;

}
export interface ApiStay {
    checkIn: string;
    checkOut: string;
    shiftDays?: 1 | 2 | 3 | 4 | 5;
    allowOnlyShift?: boolean;
}