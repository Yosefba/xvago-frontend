import 'server-only'

import { DEFAULT_SITEMAP_CHUNK_SIZE, DEFAULT_SITEMAP_REVALIDATE_SECONDS } from '@/lib/seo/sitemap'

const API_BASE = process.env.NEXT_PUBLIC_API_URL
  ? `${process.env.NEXT_PUBLIC_API_URL}/api`
  : 'http://localhost/api'

export interface SitemapHotelsMetaResponse {
  totalHotels: number
  chunkSize: number
  lastGeneratedAt: string
  lastModifiedMax?: string
  supportedLocales: string[]
}

export interface SitemapHotelChunkItem {
  hid: number
  name: string
  updatedAt?: string
  isActive: boolean
  countryName?: string
  regionName?: string
  regionId?: number
}

export interface SitemapHotelsChunkResponse {
  chunkId: number
  chunkSize: number
  totalHotels: number
  items: SitemapHotelChunkItem[]
}

export async function getSitemapHotelsMeta(): Promise<SitemapHotelsMetaResponse> {
  return fetchJson<SitemapHotelsMetaResponse>('/seo/sitemaps/hotels/meta')
}

export async function getSitemapHotelsChunk(
  chunkId: number,
  limit: number = DEFAULT_SITEMAP_CHUNK_SIZE
): Promise<SitemapHotelsChunkResponse> {
  return fetchJson<SitemapHotelsChunkResponse>(
    `/seo/sitemaps/hotels/chunks/${chunkId}?limit=${limit}`
  )
}

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    next: {
      revalidate: DEFAULT_SITEMAP_REVALIDATE_SECONDS,
    },
  })

  if (!response.ok) {
    throw new Error(`Sitemap API request failed for ${path}: ${response.status}`)
  }

  return (await response.json()) as T
}
