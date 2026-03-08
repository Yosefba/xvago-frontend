import 'server-only'

import { http, HttpError } from '@/lib/api/client'
import type { User } from './types'

/**
 * Resolve the authenticated user during server rendering.
 * Returns:
 * - User when an authenticated session exists
 * - null when no authenticated session exists (401)
 * - undefined when the request failed for a non-auth reason (caller may retry on client)
 */
export async function getServerCurrentUser(locale?: string): Promise<User | null | undefined> {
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

    console.error('Failed to resolve current user on server', error)
    return undefined
  }
}
