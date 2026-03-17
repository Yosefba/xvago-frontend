'use client'

import { useEffect } from 'react'
import { useSearch } from '@/contexts/SearchContext'
import { buildRegionDestination } from '@/lib/search/region-destination'

type RegionSearchHydratorProps = {
  regionId: number
  regionNameLocalized: string
  countryNameLocalized: string
  canonicalCountrySegment?: string
  canonicalRegionSegment?: string
}

export default function RegionSearchHydrator({
  regionId,
  regionNameLocalized,
  countryNameLocalized,
  canonicalCountrySegment,
  canonicalRegionSegment,
}: RegionSearchHydratorProps) {
  const { setSelectedDestination } = useSearch()

  useEffect(() => {
    setSelectedDestination(
      buildRegionDestination({
        id: regionId,
        name: regionNameLocalized,
        countryName: countryNameLocalized,
        regionNameLocalized,
        countryNameLocalized,
        canonicalCountrySegment,
        canonicalRegionSegment,
      })
    )
  }, [
    canonicalCountrySegment,
    canonicalRegionSegment,
    countryNameLocalized,
    regionId,
    regionNameLocalized,
    setSelectedDestination,
  ])

  return null
}
