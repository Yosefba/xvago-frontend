import type { SearchOption } from '@/types/search'

type RegionDestinationArgs = {
  id: string | number
  name: string
  countryName: string
  canonicalCountrySegment?: string
  canonicalRegionSegment?: string
  regionNameLocalized?: string
  countryNameLocalized?: string
}

export const safeDecodeURIComponent = (value: string | undefined): string => {
  if (!value) return ''

  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

const normalizeSegment = (value: string | undefined): string => {
  if (typeof value !== 'string') return ''

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : ''
}

export const pickPreferredSegment = (...candidates: Array<string | undefined>): string => {
  for (const candidate of candidates) {
    const normalized = normalizeSegment(candidate)
    if (normalized) {
      return normalized
    }
  }

  return ''
}

export const buildRegionDestination = ({
  id,
  name,
  countryName,
  canonicalCountrySegment,
  canonicalRegionSegment,
  regionNameLocalized,
  countryNameLocalized,
}: RegionDestinationArgs): SearchOption => ({
  id: String(id),
  name,
  type: 'destination',
  country_name: countryName,
  country_code: '',
  regionNameLocalized: regionNameLocalized ?? name,
  countryNameLocalized: countryNameLocalized ?? countryName,
  canonicalCountrySegment,
  canonicalRegionSegment,
})

export const hasSameRegionIdentity = (
  destination: SearchOption | null | undefined,
  args: {
    id: string | number
    countrySegment?: string
    regionSegment?: string
  }
): boolean => {
  if (destination?.type !== 'destination') {
    return false
  }

  return (
    String(destination.id) === String(args.id) &&
    normalizeSegment(destination.canonicalCountrySegment) === normalizeSegment(args.countrySegment) &&
    normalizeSegment(destination.canonicalRegionSegment) === normalizeSegment(args.regionSegment)
  )
}
