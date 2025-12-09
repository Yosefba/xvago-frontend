export interface Destination {
  id: string;
  name: string;
  type: string;
  country_code: string;
  country_name: string;
}

export interface Hotel {
  id: string;
  hid: string;
  name: string;
  region_id: string;
  regionName: string;
}

export interface SuggestResponse {
  success: boolean;
  data: {
    destinations: Destination[];
    hotels: Hotel[];
  };
}

export type SearchOption = ({ type: 'destination' } & Destination) | ({ type: 'hotel' } & Hotel);
