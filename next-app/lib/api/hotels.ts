// lib/api/hotels.ts
import { http } from './client';
import { RoomOccupancyConfig } from '../../types/general';

// ============== TYPES ==============

/** Filter types for hotel search */
export interface HotelFilters {
  hotelName?: string;
  kind?: string;
  minStarRating?: string;
  maxStarRating?: string;
  minPrice?: string;
  maxPrice?: string;
  freeCancellation?: string;
  mealPlans?: string;
  features?: string;
  maxDistanceToCenter?: string;
}

export interface AvailableFilters {
  kinds: string[];
  starRatings: number[];
  priceRange: {
    min: number;
    max: number;
  };
  mealPlans: string[];
  features: string[];
}

/** Search result pagination */
export interface SearchPagination {
  page: number;
  pageSize: number;
  totalPages: number;
}

/** One hotel in the search results list */
export interface HotelDto {
  /** Supplier-wide identifier */
  id: string;

  /** Numeric identifier */
  hid: number;

  /** Hotel name */
  name?: string;

  /** Hotel type (e.g., "hotel", "apartment", "resort") */
  kind?: string;

  /** List of amenities/features */
  features: string[];

  isPackage: boolean;

  showPrice: string;
  showCurrency: string;
  showRoomName: string;
  showBeddingType: string;

  images: string[];
  starRating: number;
  address: string;

  /** Distance to city center in meters */
  distanceToCenter?: number;

  /** Meal plan for the cheapest rate */
  meal: string;
  showMeal: string;

  /** Whether the cheapest rate has free cancellation */
  freeCancellation: boolean;
}

/** Hotel search results response */
export interface SearchResultDto {
  /** Total number of hotels that match the query */
  total: number;

  /** Array of hotels for the current page */
  hotels: HotelDto[];

  pagination: SearchPagination;

  searchId: string;

  /** Applied filters information */
  appliedFilters?: {
    kind?: string[];
    starRating?: { min: number; max: number };
    priceRange?: { min: number; max: number };
    freeCancellation?: boolean;
    mealPlans?: string[];
    features?: string[];
    hasFilters: boolean;
    activeFilterCount: number;
  };

  /** Warning message if some filters couldn't be applied */
  warning?: string;
}

/** Search status response */
export interface SearchStatus {
  searchId: string;
  status: 'pending' | 'completed' | 'failed';
  message?: string;
}

/** Chat search request */
export interface ChatSearchRequest {
  destination?: string;
  region_id?: number;
  region_name?: string;
  check_in: string;
  check_out: string;
  hotel_name?: string;
  guests: RoomOccupancyConfig;
}

export interface DescriptionItem {
  title: string;
  paragraphs: string[];
}

interface AmenityGroup {
  groupName: string;
  features: string[];
}

interface PoiItem {
  name: string;
  distance: number;
}

// Hotel page dto.
export interface HotelPageDto {
  description: DescriptionItem[];
  longitude: number;
  latitude: number;
  amenities: AmenityGroup[];

  /** Supplier‑wide identifier (string, kept for later detail calls). */
  id: string;

  /** Numeric identifier – often useful for DB indexing, but optional. */
  hid: number;

  /** Hotel name the UI may show. */
  name?: string;

  images: string[];

  starRating: number;

  address: string;

  /** Processed metapolicies from backend - only present when hasAnyPolicies is true */
  metapolicies?: ProcessedMetapolicies;

  /** Additional information about the hotel */
  extraInfo?: any;

  /** Points of interest near the hotel, grouped by type */
  pointsOfInterest?: Record<string, PoiItem[]>;
}

export interface ProcessedMetapolicies {
  policies: Array<{
    type: string; // e.g., "parking", "internet", "meal"
    description: string; // Pre-formatted text ready to display
  }>;
  hasAnyPolicies: boolean;
}

/** Room rate details */
export interface RoomRate {
  net: string;
  commission: string;
  rateHash: string;
  cancellationPolicy: {
    isCancellable: boolean;
    freeCancellationUntil?: string;
    policies: Array<{
      startAt: string | null;
      endAt: string | null;
      amountCharge: string;
      amountShow: string;
    }>;
  };
  mealPlan: string;
  showMealPlan: string;
  boardType: string;
}

/** Room details */
export interface RoomDto {
  name: string;
  description?: string;
  images: string[];
  bedding: string;
  showBedding: string;
  maxOccupancy: number;
  rates: RoomRate[];
}

/** Room availability response */
export interface RoomAvailabilityDto {
  hid: number;
  roomsAvailable: RoomDto[];
  checkin: string;
  checkout: string;
  searchId?: string;
}

// ============== API FUNCTIONS ==============

/**
 * Start a hotel search and return the search ID
 */
export async function startHotelsSearch(request: ChatSearchRequest): Promise<string> {
  const { data } = await http.post<SearchStatus>('/api/hotels/chat-search', request);
  return data.searchId;
}

/**
 * Check the status of a hotel search
 */
export async function getSearchStatus(searchId: string): Promise<SearchStatus> {
  const { data } = await http.post<SearchStatus>('/api/hotels/chat-search/status', { searchId });
  return data;
}

/**
 * Wait for search completion with polling
 */
export async function waitForSearchCompletion(searchId: string): Promise<void> {
  const checkStatus = async () => getSearchStatus(searchId);

  // Check immediately
  let status = await checkStatus();
  if (status.status === 'completed') return;
  if (status.status === 'failed') throw new Error(status.message || 'Search failed');

  // Poll with exponential backoff
  let delay = 500;
  while (true) {
    await new Promise(resolve => setTimeout(resolve, delay));
    status = await checkStatus();

    if (status.status === 'completed') return;
    if (status.status === 'failed') throw new Error(status.message || 'Search failed');

    // Exponential backoff up to 5 seconds
    delay = Math.min(delay * 1.2, 5000);
  }
}

/**
 * Get a page of search results with optional filters
 */
export async function getSearchPage(
  searchId: string,
  page: number = 1,
  pageSize: number = 20,
  filters?: HotelFilters,
): Promise<SearchResultDto> {
  const { data } = await http.post<SearchResultDto>('/api/hotels/chat-search/results', {
    searchId,
    page,
    pageSize,
    filters,
  });
  return data;
}

/**
 * Get available filters for a search
 */
export async function getAvailableFilters(searchId: string): Promise<AvailableFilters> {
  const { data } = await http.post<AvailableFilters>('/api/hotels/chat-search/filters', {
    searchId,
  });
  return data;
}

/**
 * Main search function that handles the full flow
 * Starts search, waits for completion, and returns first page of results
 */
export async function hotelsSearch(request: ChatSearchRequest): Promise<SearchResultDto> {
  const searchId = await startHotelsSearch(request);
  await waitForSearchCompletion(searchId);
  return await getSearchPage(searchId, 1, 20);
}

/**
 * Get hotel page details
 */
export async function getHotelPage(args: {
  hid: number;
  checkin?: string;
  checkout?: string;
  guests: RoomOccupancyConfig;
}): Promise<HotelPageDto> {
  const { data } = await http.post<HotelPageDto>('/hotels/hotel-page', args);
  return data;
}

/**
 * Get room availability for a hotel
 */
export async function getRoomAvailability(args: {
  hid: number;
  checkin: string;
  checkout: string;
  guests: RoomOccupancyConfig;
  searchId?: string;
}): Promise<RoomAvailabilityDto> {
  const { data } = await http.post<RoomAvailabilityDto>('/hotels/hotel-rooms', args);
  return data;
}
