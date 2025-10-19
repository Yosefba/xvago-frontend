import { ApiHotel, EnrichedApiHotel, Image } from './booking-api';

export interface Result {
    code: number;
    room_code: string;
    description: string;
}

export interface FacilityInfo {
    facilities: Array<{
        facilityName: string;
        facilityCode: string;
        facility: object;
        // other relevant fields from elem
    }>;
}

export interface getHotelDetailsResponse {
    roomsInfo: Result[];
    facilitiesInfo: FacilityInfo;
    hotel: EnrichedApiHotel;
}

export interface HotelListItem {
    code: number;
    name: string;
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
    currency: string;
    image: Image;
}
export interface GetHotelsResponse {
    checkIn: string;
    checkOut: string;
    hotels: HotelListItem[];
    total: number;
}
