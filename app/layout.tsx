import type { Metadata, Viewport } from 'next'
import { Inter, Heebo } from 'next/font/google'
import { getLocale } from 'next-intl/server'
import { rtlLocales } from '@/i18n/config'
import './globals.css'

// Run entire app on the Edge runtime for Cloudflare Pages
export const runtime = 'edge'

// Latin font (English)
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

// Hebrew font
const heebo = Heebo({
  subsets: ['hebrew', 'latin'],
  variable: '--font-heebo',
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover' as const,
  // Tell browsers to resize layout viewport when keyboard appears (progressive enhancement)
  interactiveWidget: 'resizes-content',
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://xvago.com'

export const metadata: Metadata = {
  title: {
    template: '%s | Xvago',
    default: 'Xvago - AI Travel Assistant',
  },
  description: 'Your intelligent travel companion for hotel search and bookings',
  keywords: ['hotels', 'travel', 'booking', 'AI assistant', 'accommodation'],
  authors: [{ name: 'Xvago' }],
  creator: 'Xvago',
  metadataBase: new URL(BASE_URL),
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
  },
  openGraph: {
    type: 'website',
    siteName: 'Xvago',
    images: ['/assets/cover.png'],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/assets/cover.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Derive locale on the server to set correct lang/dir on <html>
  const locale = (await getLocale()) as 'en' | 'he'
  const dir = rtlLocales.includes(locale) ? 'rtl' : 'ltr'
  const fontClass = locale === 'he' ? heebo.variable : inter.variable

  return (
    <html lang={locale} dir={dir} className={fontClass} suppressHydrationWarning>
      <head>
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
