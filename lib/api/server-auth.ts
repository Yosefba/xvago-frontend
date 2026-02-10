import 'server-only'

import { headers } from 'next/headers'
import type { User } from './types'

const API_BASE = process.env.NEXT_PUBLIC_API_URL
  ? `${process.env.NEXT_PUBLIC_API_URL}/api`
  : 'http://localhost/api'

/**
 * Resolve the authenticated user during server rendering.
 * Returns null when no authenticated session is available.
 */
export async function getServerCurrentUser(locale?: string): Promise<User | null> {
  const requestHeaders = await headers()
  const cookie = requestHeaders.get('cookie')

  if (!cookie) {
    return null
  }

  try {
    const response = await fetch(`${API_BASE}/auth/me`, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        cookie,
        ...(locale ? { 'Accept-Language': locale } : {}),
      },
    })

    if (!response.ok) {
      return null
    }

    const user = (await response.json()) as User
    return user?.id ? user : null
  } catch {
    return null
  }
}
