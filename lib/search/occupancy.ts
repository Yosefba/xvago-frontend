/**
 * Occupancy utilities for search functionality
 * Handles room and guest configuration parsing/serialization
 */

import type { RoomOccupancyConfig } from '@/types/general';

export const DEFAULT_OCCUPANCY: RoomOccupancyConfig = [{ adults: 2, children: [] }];

/**
 * Parse occupancy string from URL format
 * Format: "2|3-5.7" = [{ adults: 2, children: [] }, { adults: 3, children: [5, 7] }]
 * - Rooms separated by |
 * - Adults and children separated by -
 * - Child ages separated by .
 */
export const parseOccupancy = (raw: string | null | undefined): RoomOccupancyConfig | null => {
  if (!raw) return null;

  const rooms = raw
    .split('|')
    .map(room => {
      const [adultsPart, childrenPart] = room.split('-');
      const adults = Number.parseInt(adultsPart, 10);
      if (!Number.isFinite(adults) || adults <= 0) return null;

      const children = childrenPart?.length
        ? childrenPart
            .split('.')
            .filter(Boolean)
            .map(age => Number.parseInt(age, 10))
            .filter(Number.isFinite)
        : [];

      return { adults, children };
    })
    .filter((room): room is NonNullable<typeof room> => Boolean(room));

  return rooms.length > 0 ? rooms : null;
};

/**
 * Serialize occupancy config to URL format
 */
export const serializeOccupancy = (config: RoomOccupancyConfig): string =>
  config
    .map(room => {
      const childrenPart = room.children?.length ? room.children.join('.') : '';
      return childrenPart ? `${room.adults}-${childrenPart}` : `${room.adults}`;
    })
    .join('|');

/**
 * Get total number of guests from occupancy config
 */
export const getTotalGuests = (config: RoomOccupancyConfig): number =>
  config.reduce((sum, room) => sum + room.adults + room.children.length, 0);

/**
 * Get total number of adults from occupancy config
 */
export const getTotalAdults = (config: RoomOccupancyConfig): number =>
  config.reduce((sum, room) => sum + room.adults, 0);

/**
 * Get total number of children from occupancy config
 */
export const getTotalChildren = (config: RoomOccupancyConfig): number =>
  config.reduce((sum, room) => sum + room.children.length, 0);

/**
 * Format occupancy for display
 */
export const formatOccupancyDisplay = (
  config: RoomOccupancyConfig,
  style: 'short' | 'long' = 'long',
): string => {
  const totalGuests = getTotalGuests(config);

  if (style === 'short') {
    return `${config.length}R, ${totalGuests}G`;
  }

  const roomText = config.length === 1 ? 'room' : 'rooms';
  const guestText = totalGuests === 1 ? 'guest' : 'guests';
  return `${config.length} ${roomText}, ${totalGuests} ${guestText}`;
};

/**
 * Create a deep copy of occupancy config to avoid mutation issues
 */
export const cloneOccupancy = (config: RoomOccupancyConfig): RoomOccupancyConfig =>
  config.map(room => ({ adults: room.adults, children: [...room.children] }));
