import 'server-only'

import { http, HttpError } from '@/lib/api/client'
import type { User } from './types'

/**
 * Resolve the authenticated user during server rendering.
 * Returns null when no authenticated session is available.
 */
export async function getServerCurrentUser(locale?: string): Promise<User | null> {
  try {
    const { data } = await http.get<User>('/auth/me', {
      headers: locale ? { 'Accept-Language': locale } : undefined,
      cache: 'no-store',
    })

    return data?.id ? data : null
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) {
      return null
    }

    return null
  }
}
