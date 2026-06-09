'use client'

import { useQuery } from '@tanstack/react-query'
import { getCurrencies } from '@/lib/api/currencies'
import type { SupportedCurrency } from '@/lib/currency/constants'

export function useCurrencies() {
  return useQuery<SupportedCurrency[]>({
    queryKey: ['currencies'],
    queryFn: ({ signal }) => getCurrencies(signal),
    staleTime: 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
  })
}
