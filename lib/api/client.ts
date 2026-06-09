/**
 * Lightweight fetch-based client that works in Cloudflare Workers and browsers.
 * Mimics the small subset of axios used across the app (defaults + get/post/delete).
 */

import { CURRENCY_HEADER_NAME, CURRENCY_SOURCE_HEADER_NAME } from '@/lib/currency/constants'
import { unwrapApiData } from './unwrapApiData'

type ResponseType = 'json' | 'blob'

export const TIME_ZONE_HEADER_NAME = 'X-Xvago-Time-Zone'
const CLOUDFLARE_TIME_ZONE_HEADER_NAME = 'CF-Timezone'

type RequestConfig = {
  params?: Record<string, string | number | boolean | null | undefined>
  headers?: Record<string, string>
  responseType?: ResponseType
  signal?: AbortSignal
  cache?: RequestCache
}

/**
 * Custom error class that includes HTTP status code and parsed error data
 */
export class HttpError extends Error {
  status: number
  data: unknown

  constructor(status: number, message: string, data?: unknown) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.data = data
  }
}

const defaults = {
  baseURL: '/api',
  headers: {
    common: {} as Record<string, string>,
  },
}

function hasHeader(headers: Record<string, string>, headerName: string): boolean {
  const normalizedHeaderName = headerName.toLowerCase()
  return Object.keys(headers).some(key => key.toLowerCase() === normalizedHeaderName)
}

async function getServerRequestHeader(headerName: string): Promise<string | null> {
  if (typeof window !== 'undefined') {
    return null
  }

  try {
    const { headers } = await import('next/headers')
    const requestHeaders = await headers()
    return requestHeaders.get(headerName)
  } catch {
    return null
  }
}

function getBrowserTimeZone(): string | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null
  } catch {
    return null
  }
}

async function resolveRequestTimeZoneHeader(): Promise<string | null> {
  const browserTimeZone = getBrowserTimeZone()
  if (browserTimeZone) {
    return browserTimeZone
  }

  return (
    (await getServerRequestHeader(TIME_ZONE_HEADER_NAME)) ??
    (await getServerRequestHeader(CLOUDFLARE_TIME_ZONE_HEADER_NAME))
  )
}

export async function applySharedRequestHeaders(
  headers: Record<string, string>
): Promise<Record<string, string>> {
  if (!hasHeader(headers, TIME_ZONE_HEADER_NAME)) {
    const timeZoneHeader = await resolveRequestTimeZoneHeader()
    if (timeZoneHeader) {
      headers[TIME_ZONE_HEADER_NAME] = timeZoneHeader
    }
  }

  return headers
}

async function resolveServerOrigin(): Promise<string | null> {
  const forwardedProto = await getServerRequestHeader('x-forwarded-proto')
  const forwardedHost = await getServerRequestHeader('x-forwarded-host')
  const host = forwardedHost ?? (await getServerRequestHeader('host'))

  if (host) {
    const proto = forwardedProto ?? (host.includes('localhost') ? 'http' : 'https')
    return `${proto}://${host}`
  }

  return process.env.NEXT_PUBLIC_SITE_URL ?? null
}

async function buildUrl(path: string, params?: RequestConfig['params']): Promise<string> {
  const base = defaults.baseURL.replace(/\/+$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  const url = (() => {
    if (/^https?:\/\//i.test(base)) {
      return new URL(`${base}${normalizedPath}`)
    }

    if (typeof window !== 'undefined') {
      return new URL(`${base}${normalizedPath}`, window.location.origin)
    }

    return null
  })()

  if (!url) {
    const origin = await resolveServerOrigin()
    if (!origin) {
      throw new Error('Unable to resolve API origin for server request')
    }

    const serverUrl = new URL(`${base}${normalizedPath}`, origin)

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === null) return
        serverUrl.searchParams.append(key, String(value))
      })
    }

    return serverUrl.toString()
  }

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null) return
      url.searchParams.append(key, String(value))
    })
  }

  return url.toString()
}

async function request<T = unknown>(
  method: string,
  url: string,
  body?: unknown,
  config?: RequestConfig
) {
  const headers: Record<string, string> = {
    ...defaults.headers.common,
    ...(config?.headers ?? {}),
  }

  await applySharedRequestHeaders(headers)

  if (!hasHeader(headers, 'cookie')) {
    const serverCookieHeader = await getServerRequestHeader('cookie')
    if (serverCookieHeader) {
      headers.cookie = serverCookieHeader
    }
  }

  if (!hasHeader(headers, CURRENCY_HEADER_NAME)) {
    const currencyHeader = await getServerRequestHeader(CURRENCY_HEADER_NAME)
    if (currencyHeader) {
      headers[CURRENCY_HEADER_NAME] = currencyHeader
    }
  }

  if (!hasHeader(headers, CURRENCY_SOURCE_HEADER_NAME)) {
    const sourceHeader = await getServerRequestHeader(CURRENCY_SOURCE_HEADER_NAME)
    if (sourceHeader) {
      headers[CURRENCY_SOURCE_HEADER_NAME] = sourceHeader
    }
  }

  const init: RequestInit = {
    method,
    credentials: 'include',
    headers,
  }

  if (config?.signal) {
    init.signal = config.signal
  }

  if (config?.cache) {
    init.cache = config.cache
  }

  if (body !== undefined && body !== null) {
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
    const isBlob = typeof Blob !== 'undefined' && body instanceof Blob

    if (!isFormData && !isBlob && typeof body === 'object') {
      headers['Content-Type'] = headers['Content-Type'] ?? 'application/json'
      init.body = JSON.stringify(body)
    } else {
      init.body = body as BodyInit
    }
  }

  const target = await buildUrl(url, config?.params)
  const res = await fetch(target, init)

  if (!res.ok) {
    let errorData: unknown
    let errorMessage: string

    try {
      const isJson = res.headers.get('content-type')?.includes('application/json')
      if (isJson) {
        errorData = await res.json()
        const errorRecord =
          errorData && typeof errorData === 'object'
            ? (errorData as Record<string, unknown>)
            : null
        const nestedError =
          errorRecord &&
          errorRecord.error &&
          typeof errorRecord.error === 'object' &&
          !Array.isArray(errorRecord.error)
            ? (errorRecord.error as Record<string, unknown>)
            : null

        errorMessage =
          (nestedError && typeof nestedError.message === 'string'
            ? nestedError.message
            : null) ||
          (errorRecord && typeof errorRecord.message === 'string'
            ? String(errorRecord.message)
            : null) ||
          (errorRecord && typeof errorRecord.error === 'string'
            ? String(errorRecord.error)
            : null) ||
          res.statusText
      } else {
        errorMessage = await res.text().catch(() => res.statusText)
        errorData = { error: errorMessage }
      }
    } catch {
      errorMessage = res.statusText
      errorData = { error: errorMessage }
    }

    throw new HttpError(res.status, errorMessage, errorData)
  }

  let data: unknown
  const responseType = config?.responseType ?? 'json'

  if (responseType === 'blob') {
    data = await res.blob()
  } else if (res.status === 204) {
    data = null
  } else {
    const isJson = res.headers.get('content-type')?.includes('application/json')
    const json = isJson ? await res.json() : await res.text()
    data = isJson ? unwrapApiData(json) : json
  }

  return { data: data as T, status: res.status }
}

/**
 * Set the Accept-Language header for all API requests.
 */
export function setAcceptLanguage(locale: string) {
  defaults.headers.common['Accept-Language'] = locale
}

export const http = {
  defaults,
  get: <T = unknown>(url: string, config?: RequestConfig) =>
    request<T>('GET', url, undefined, config),
  post: <T = unknown>(url: string, body?: unknown, config?: RequestConfig) =>
    request<T>('POST', url, body, config),
  put: <T = unknown>(url: string, body?: unknown, config?: RequestConfig) =>
    request<T>('PUT', url, body, config),
  patch: <T = unknown>(url: string, body?: unknown, config?: RequestConfig) =>
    request<T>('PATCH', url, body, config),
  delete: <T = unknown>(url: string, config?: RequestConfig) =>
    request<T>('DELETE', url, undefined, config),
}
