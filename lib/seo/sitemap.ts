import { defaultLocale } from '@/i18n/config'
import { buildLocaleAlternates, buildLocalePath } from '@/lib/seo/locale-paths'

export const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://xvago.com'

export const MAX_SITEMAP_URLS_PER_FILE = 50000
export const MAX_SITEMAP_UNCOMPRESSED_BYTES = 52_428_800 // 50MB per sitemap protocol

export const DEFAULT_SITEMAP_CHUNK_SIZE = toPositiveInteger(process.env.SITEMAP_CHUNK_SIZE, 10000)
export const DEFAULT_SITEMAP_REVALIDATE_SECONDS = toPositiveInteger(
  process.env.SITEMAP_REVALIDATE_SECONDS,
  86400
)

export const SITEMAP_STALE_WHILE_REVALIDATE_SECONDS = Math.max(
  DEFAULT_SITEMAP_REVALIDATE_SECONDS,
  86400
)

export const SITEMAP_CACHE_CONTROL =
  `public, max-age=0, s-maxage=${DEFAULT_SITEMAP_REVALIDATE_SECONDS}, ` +
  `stale-while-revalidate=${SITEMAP_STALE_WHILE_REVALIDATE_SECONDS}, stale-if-error=604800`

export function toAbsoluteUrl(path: string): string {
  return new URL(path, BASE_URL).toString()
}

export function buildCanonicalAbsoluteUrl(path: string): string {
  return toAbsoluteUrl(buildLocalePath(path, defaultLocale))
}

export function buildAlternateAbsoluteUrls(path: string): Record<string, string> {
  const alternates = buildLocaleAlternates(path)
  const absoluteAlternates: Record<string, string> = {}

  for (const [locale, localePath] of Object.entries(alternates)) {
    absoluteAlternates[locale] = toAbsoluteUrl(localePath)
  }

  return absoluteAlternates
}

function toPositiveInteger(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}
