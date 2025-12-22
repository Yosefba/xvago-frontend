/**
 * Hotel slug utilities for URL handling
 * Manages hotel URL slugs in format: hotel-name-{id}
 */

import { slugify } from '@/lib/slugify';

export interface ParsedHotelSlug {
  id: string | undefined;
  slug: string | undefined;
  nameFromSlug: string | undefined;
}

/**
 * Parse a hotel URL parameter to extract ID and slug
 * Input: "grand-hotel-123" -> { id: "123", slug: "grand-hotel", nameFromSlug: "grand hotel" }
 */
export const parseHotelSlug = (raw: string | undefined): ParsedHotelSlug => {
  if (!raw) {
    return { id: undefined, slug: undefined, nameFromSlug: undefined };
  }

  const decoded = decodeURIComponent(raw);
  const parts = decoded.split('-');

  if (parts.length < 2) {
    return { id: decoded, slug: undefined, nameFromSlug: undefined };
  }

  const id = parts.pop();
  const slug = parts.join('-');
  const nameFromSlug = slug.replace(/-/g, ' ');

  return { id, slug, nameFromSlug };
};

/**
 * Build a hotel URL slug from name and ID
 * Input: ("Grand Hotel", "123") -> "grand-hotel-123"
 */
export const buildHotelSlug = (name: string, hotelId: string | number): string => {
  const slug = slugify(name || `${hotelId}`);
  return `${slug}-${hotelId}`;
};

/**
 * Check if a URL slug matches the canonical slug for a hotel
 */
export const isCanonicalSlug = (
  urlSlug: string | undefined,
  hotelName: string,
  hotelId: string | number,
): boolean => {
  if (!urlSlug) return false;
  const canonical = buildHotelSlug(hotelName, hotelId);
  return `${urlSlug}-${hotelId}` === canonical;
};

/**
 * Build canonical hotel URL path
 */
export const buildHotelPath = (
  locale: string,
  hotelName: string,
  hotelId: string | number,
  options?: { useCSR?: boolean },
): string => {
  const slug = buildHotelSlug(hotelName, hotelId);
  const prefix = options?.useCSR ? '/s' : '';
  return `/${locale}${prefix}/hotels/${slug}`;
};
