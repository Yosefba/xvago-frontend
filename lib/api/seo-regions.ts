import { http } from './client'

export interface SeoRegionSummary {
  regionId: number
  regionNameLocalized: string
  countryNameLocalized: string
  canonicalCountrySegment: string
  canonicalRegionSegment: string
  canonicalPath: string
}

export interface SeoRegionHotelDto {
  id: string
  hid: number
  name: string
  kind?: string
  starRating: number
  address: string
  images: string[]
  features: string[]
  hotelPath: string
}

export interface SeoRegionHotelsResponse {
  region: SeoRegionSummary
  total: number
  pagination: {
    page: number
    pageSize: number
    totalPages: number
  }
  hotels: SeoRegionHotelDto[]
}

export async function getSeoRegionHotels(
  regionId: number,
  args?: {
    page?: number
    pageSize?: number
    locale?: string
    signal?: AbortSignal
  }
): Promise<SeoRegionHotelsResponse> {
  const { page = 1, pageSize = 20, locale, signal } = args ?? {}
  const { data } = await http.get<SeoRegionHotelsResponse>(`/seo/regions/${regionId}/hotels`, {
    params: {
      page,
      pageSize,
    },
    headers: locale
      ? {
          'Accept-Language': locale,
        }
      : undefined,
    signal,
    cache: 'no-store',
  })

  return data
}
