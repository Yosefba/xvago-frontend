// lib/api/client.ts
/**
 * Lightweight fetch-based client that works in Cloudflare Workers and browsers.
 * Mimics the small subset of axios used across the app (defaults + get/post/delete).
 */

type ResponseType = 'json' | 'blob'

type RequestConfig = {
  params?: Record<string, string | number | boolean | null | undefined>
  headers?: Record<string, string>
  responseType?: ResponseType
  signal?: AbortSignal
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

const API_BASE = process.env.NEXT_PUBLIC_API_URL
  ? `${process.env.NEXT_PUBLIC_API_URL}/api`
  : 'http://localhost/api'

const defaults = {
  baseURL: API_BASE,
  headers: {
    common: {} as Record<string, string>,
  },
}

function hasHeader(headers: Record<string, string>, headerName: string): boolean {
  const normalizedHeaderName = headerName.toLowerCase()
  return Object.keys(headers).some(key => key.toLowerCase() === normalizedHeaderName)
}

async function getServerRequestCookieHeader(): Promise<string | null> {
  if (typeof window !== 'undefined') {
    return null
  }

  try {
    const { headers } = await import('next/headers')
    const requestHeaders = await headers()
    return requestHeaders.get('cookie')
  } catch {
    return null
  }
}

const buildUrl = (path: string, params?: RequestConfig['params']) => {
  const base = defaults.baseURL.replace(/\/+$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const url = new URL(`${base}${normalizedPath}`)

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

  // When executing on the server (SSR/RSC), forward incoming browser cookies to the API.
  // This keeps backend cookie-based currency resolution consistent with client-side requests.
  if (!hasHeader(headers, 'cookie')) {
    const serverCookieHeader = await getServerRequestCookieHeader()
    if (serverCookieHeader) {
      headers.cookie = serverCookieHeader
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

  const target = buildUrl(url, config?.params)
  const res = await fetch(target, init)

  if (!res.ok) {
    // Parse error response to provide detailed error information
    let errorData: unknown
    let errorMessage: string

    try {
      const isJson = res.headers.get('content-type')?.includes('application/json')
      if (isJson) {
        errorData = await res.json()
        // Extract message from common error response formats
        errorMessage =
          (errorData && typeof errorData === 'object' && 'message' in errorData
            ? String((errorData as Record<string, unknown>).message)
            : null) ||
          (errorData && typeof errorData === 'object' && 'error' in errorData
            ? String((errorData as Record<string, unknown>).error)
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
    data = isJson ? await res.json() : await res.text()
  }

  return { data: data as T, status: res.status }
}

/**
 * Set the Accept-Language header for all API requests
 * This should be called when the locale changes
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
