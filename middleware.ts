import { NextRequest, NextResponse } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'
import {
  CURRENCY_COOKIE_MAX_AGE_SECONDS,
  CURRENCY_COOKIE_NAME,
  CURRENCY_HEADER_NAME,
  CURRENCY_SOURCE_HEADER_NAME,
} from '@/lib/currency/constants'
import { AUTH_COOKIE_NAME } from '@/lib/auth/constants'
import { readCountryCodeFromHeaders, resolveCurrencyContext } from '@/lib/currency/resolution'

const intlMiddleware = createIntlMiddleware(routing)

function applyCurrencyContext(
  request: NextRequest,
  response: NextResponse,
  currency: string,
  source: string
): void {
  response.headers.set(CURRENCY_HEADER_NAME, currency)
  response.headers.set(CURRENCY_SOURCE_HEADER_NAME, source)

  const currentCurrencyCookie = request.cookies.get(CURRENCY_COOKIE_NAME)?.value
  if (currentCurrencyCookie === currency) {
    return
  }

  response.cookies.set(CURRENCY_COOKIE_NAME, currency, {
    path: '/',
    maxAge: CURRENCY_COOKIE_MAX_AGE_SECONDS,
    sameSite: 'lax',
    secure: request.nextUrl.protocol === 'https:',
  })
}

export default function middleware(request: NextRequest) {
  const currencyContext = resolveCurrencyContext({
    authToken: request.cookies.get(AUTH_COOKIE_NAME)?.value,
    currencyCookie: request.cookies.get(CURRENCY_COOKIE_NAME)?.value,
    countryCode: readCountryCodeFromHeaders(request.headers),
  })

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set(CURRENCY_HEADER_NAME, currencyContext.currency)
  requestHeaders.set(CURRENCY_SOURCE_HEADER_NAME, currencyContext.source)

  const pathname = request.nextUrl.pathname
  const isApiRoute = pathname === '/api' || pathname.startsWith('/api/')

  if (isApiRoute) {
    const response = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })

    applyCurrencyContext(request, response, currencyContext.currency, currencyContext.source)
    return response
  }

  const response = intlMiddleware(request)
  applyCurrencyContext(request, response, currencyContext.currency, currencyContext.source)
  return response
}

export const config = {
  matcher: ['/((?!_next|_vercel|.*\\..*).*)'],
}
