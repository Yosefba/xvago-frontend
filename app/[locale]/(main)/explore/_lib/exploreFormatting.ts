import type { ExploreAttraction, ExploreImage, ExploreRelatedItem } from '@/lib/api/explore'

export function formatScopeLabel(city?: string, country?: string) {
  if (city && country) return `${city}, ${country}`
  if (country) return country
  return 'popular destinations'
}

export function parsePositivePage(value: string | null) {
  if (!value) return 1
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
}

export function formatKind(kind: string) {
  return kind.replace(/_/g, ' ')
}

export function formatHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export function formatCompact(value: number) {
  return Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(
    value
  )
}

export function formatReviewProvider(provider: string) {
  const normalized = provider.toUpperCase()
  if (normalized === 'TRIPADVISOR') return 'Tripadvisor'
  if (normalized === 'VIATOR') return 'Viator'
  return provider.charAt(0).toUpperCase() + provider.slice(1).toLowerCase()
}

export function reviewProviderClass(provider: string) {
  const normalized = provider.toUpperCase()
  if (normalized === 'TRIPADVISOR') return 'text-emerald-600'
  if (normalized === 'VIATOR') return 'text-cyan-600'
  if (normalized === 'GOOGLE') return 'text-blue-600'
  return 'text-foreground'
}

export function normalizeImages(item: ExploreAttraction): ExploreImage[] {
  const images = item.images?.length ? item.images : item.image?.url ? [item.image] : []
  return dedupeImages(images)
}

export function normalizeRelatedImages(item: ExploreRelatedItem): ExploreImage[] {
  const images = item.images?.length ? item.images : item.image?.url ? [item.image] : []
  return dedupeImages(images)
}

function dedupeImages(images: ExploreImage[]) {
  const byKey = new Map<string, ExploreImage>()
  images
    .filter(image => Boolean(image.url))
    .forEach(image => {
      const key = imageKey(image.url)
      const existing = byKey.get(key)
      if (!existing || imageScore(image) > imageScore(existing)) {
        byKey.set(key, image)
      }
    })

  const deduped = Array.from(byKey.values())
  const hasHighQualityImage = deduped.some(isUsefulGalleryImage)
  return deduped
    .filter(image => !hasHighQualityImage || isUsefulGalleryImage(image))
    .slice(0, 5)
}

function imageScore(image: ExploreImage) {
  return (image.width ?? 0) * (image.height ?? 0)
}

function isUsefulGalleryImage(image: ExploreImage) {
  if (!image.width || !image.height) return true
  return image.width >= 480 && image.height >= 320
}

function imageKey(url: string) {
  try {
    const parsed = new URL(url)
    parsed.search = ''
    return parsed.toString().replace(/\/(?:thumb|small|medium|large|xlarge)(?=\/|$)/i, '/')
  } catch {
    return url
  }
}
