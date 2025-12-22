import type { Metadata, Viewport } from 'next'
import { getLocale } from 'next-intl/server'
import { rtlLocales } from '@/i18n/config'
import './globals.css'

// Run entire app on the Edge runtime for Cloudflare Pages
export const runtime = 'edge'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover' as const,
}

export const metadata: Metadata = {
  title: 'Xvago - AI Travel Assistant',
  description: 'Your intelligent travel companion for hotel search and bookings',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Derive locale on the server to set correct lang/dir on <html>
  const locale = (await getLocale()) as 'en' | 'he'
  const dir = rtlLocales.includes(locale) ? 'rtl' : 'ltr'

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <head>
        {/* Mapbox GL CSS */}
        <link href="https://api.mapbox.com/mapbox-gl-js/v3.14.0/mapbox-gl.css" rel="stylesheet" />
        {/* GLightbox CSS */}
        <link
          href="https://cdn.jsdelivr.net/npm/glightbox@3.3.0/dist/css/glightbox.min.css"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
