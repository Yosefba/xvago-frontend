'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { updateCurrencyPreference } from '@/lib/api/auth'
import { normalizeCurrency } from '@/lib/currency/constants'
import { useCurrencyStore } from '@/lib/stores/currency-store'

function clearTransientSearchParams(searchParams: { toString(): string }): URLSearchParams {
  const next = new URLSearchParams(searchParams.toString())
  next.delete('searchId')
  next.delete('rateHash')
  next.delete('prebookId')
  return next
}

export function useChangeCurrency() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const confirmUserChange = useCurrencyStore(state => state.confirmUserChange)

  const mutation = useMutation({
    mutationFn: (currency: string) => updateCurrencyPreference(normalizeCurrency(currency)),
    onSuccess: async result => {
      confirmUserChange(result.currency, result.source)

      const next = clearTransientSearchParams(searchParams)
      const query = next.toString()
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })

      await Promise.allSettled([
        queryClient.invalidateQueries({ queryKey: ['hotel-search'] }),
        queryClient.invalidateQueries({ queryKey: ['destination-search'] }),
        queryClient.invalidateQueries({ queryKey: ['room-availability'] }),
        queryClient.invalidateQueries({ queryKey: ['dialog-hotel-search'] }),
      ])

      router.refresh()
    },
  })

  return {
    changeCurrency: mutation.mutateAsync,
    isPending: mutation.isPending,
    error: mutation.error,
  }
}
