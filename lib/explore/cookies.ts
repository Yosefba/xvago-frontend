import {
  EXPLORE_SCOPE_COOKIE_MAX_AGE_SECONDS,
  EXPLORE_SCOPE_COOKIE_NAME,
} from '@/lib/explore/constants'
import {
  type ExploreScopePreference,
  type ExploreScopeSnapshot,
  isExploreScopePreference,
} from '@/lib/explore/scope'

function decodeCookieValue(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function parseExploreScopeCookie(value: string | null | undefined): ExploreScopePreference | undefined {
  if (!value?.trim()) return undefined

  try {
    const parsed = JSON.parse(decodeCookieValue(value)) as unknown
    return isExploreScopePreference(parsed) ? parsed : undefined
  } catch {
    return undefined
  }
}

export function resolveExploreScopeFromCookies(
  exploreScopeCookie?: string | null
): ExploreScopeSnapshot {
  const scope = parseExploreScopeCookie(exploreScopeCookie)
  return scope ? { scope } : {}
}

interface CookieStoreLike {
  get(name: string): { value: string } | undefined
}

export function resolveExploreScopeFromCookieStore(
  cookieStore: CookieStoreLike
): ExploreScopeSnapshot {
  return resolveExploreScopeFromCookies(cookieStore.get(EXPLORE_SCOPE_COOKIE_NAME)?.value)
}

export function readExploreScopeFromDocumentCookie(): ExploreScopePreference | undefined {
  if (typeof document === 'undefined') return undefined

  const entry = document.cookie
    .split(';')
    .map(part => part.trim())
    .find(part => part.startsWith(`${EXPLORE_SCOPE_COOKIE_NAME}=`))

  if (!entry) return undefined

  const rawValue = entry.slice(EXPLORE_SCOPE_COOKIE_NAME.length + 1)
  return parseExploreScopeCookie(rawValue)
}

export function setExploreScopeCookie(scope: ExploreScopePreference): void {
  if (typeof document === 'undefined') return

  const encoded = encodeURIComponent(JSON.stringify(scope))
  document.cookie = `${EXPLORE_SCOPE_COOKIE_NAME}=${encoded}; path=/; max-age=${EXPLORE_SCOPE_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`
}

export function clearExploreScopeCookie(): void {
  if (typeof document === 'undefined') return

  document.cookie = `${EXPLORE_SCOPE_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`
}
