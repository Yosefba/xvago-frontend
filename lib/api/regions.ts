import 'server-only'

import { cache } from 'react'
import { http } from '@/lib/api/client'

export interface LocalizedRegionLookupResponse {
  regionId: number
  regionNameLocalized: string
  countryNameLocalized: string
  canonicalCountrySegment?: string
  canonicalRegionSegment?: string
}

async function fetchLocalizedRegionById(
  regionId: string | number,
  locale: string
): Promise<LocalizedRegionLookupResponse> {
  const numericRegionId =
    typeof regionId === 'number' ? regionId : Number.parseInt(String(regionId), 10)

  if (!Number.isFinite(numericRegionId)) {
    throw new Error(`Invalid region id: ${regionId}`)
  }

  const { data } = await http.get<LocalizedRegionLookupResponse>(
    `/regions/${numericRegionId}/localized`,
    {
      headers: {
        'Accept-Language': locale,
      },
      cache: 'no-store',
    }
  )

  return data
}

export const getLocalizedRegionById = cache(fetchLocalizedRegionById)
