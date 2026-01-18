/**
 * Destination slug utilities for URL handling
 * Manages destination URL slugs in format: destination-name-{uuid}
 */

import { slugify } from '@/lib/slugify'

export interface ParsedDestinationSlug {
  id: string | undefined
  slug: string | undefined
  nameFromSlug: string | undefined
}

/**
 * Parse a destination URL parameter to extract UUID and slug
 * Input: "new-york-usa-abc123-def456-..." -> { id: "abc123-def456-...", slug: "new-york-usa", nameFromSlug: "new york usa" }
 *
 * UUID format: 8-4-4-4-12 characters (e.g., a1b2c3d4-e5f6-7890-abcd-ef1234567890)
 */
export const parseDestinationSlug = (raw: string | undefined): ParsedDestinationSlug => {
  if (!raw) {
    return { id: undefined, slug: undefined, nameFromSlug: undefined }
  }

  const decoded = decodeURIComponent(raw)

  // UUID pattern: 8-4-4-4-12 hex characters
  const uuidPattern = /[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i
  const match = decoded.match(uuidPattern)

  if (!match) {
    // No UUID found, treat the whole thing as an ID
    return { id: decoded, slug: undefined, nameFromSlug: undefined }
  }

  const id = match[0]
  const idIndex = decoded.lastIndexOf(id)

  // Get everything before the UUID (minus the trailing dash)
  const slug = decoded.slice(0, idIndex - 1)
  const nameFromSlug = slug.replace(/-/g, ' ')

  return { id, slug, nameFromSlug }
}

/**
 * Build a destination URL slug from name and UUID
 * Input: ("New York, USA", "abc123-def456-...") -> "new-york-usa-abc123-def456-..."
 */
export const buildDestinationSlug = (name: string, destinationId: string): string => {
  const slug = slugify(name || destinationId)
  return `${slug}-${destinationId}`
}

/**
 * Build canonical destination URL path
 */
export const buildDestinationPath = (
  locale: string,
  destinationName: string,
  destinationId: string,
  options?: { useCSR?: boolean }
): string => {
  const slug = buildDestinationSlug(destinationName, destinationId)
  const prefix = options?.useCSR ? '/s' : ''
  return `/${locale}${prefix}/destination/${slug}`
}
