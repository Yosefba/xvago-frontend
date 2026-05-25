'use client'

import { useQuery } from '@tanstack/react-query'
import { getCurrencies, type CurrenciesResponse } from '@/lib/api/currencies'

export function useCurrencies() {
  return useQuery<CurrenciesResponse>({
    queryKey: ['currencies'],
    queryFn: ({ signal }) => getCurrencies(signal),
    staleTime: 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
  })
}
