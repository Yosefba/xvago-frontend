import type { Metadata, Viewport } from 'next'
import { Inter, Heebo, Cairo } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server'
import { locales, getDirection, type Locale } from '@/i18n/config'
import { notFound } from 'next/navigation'
import CoreProviders from '../CoreProviders'
import '../globals.css'

// Latin font (English, Ukrainian)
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

// Arabic font
const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  variable: '--font-cairo',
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

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('metadata')

  return {
    title: {
      template: t('title.template'),
      default: t('title.default'),
    },
    description: t('description'),
    keywords: [
      t('keywords.hotels'),
      t('keywords.travel'),
      t('keywords.booking'),
      t('keywords.aiAssistant'),
      t('keywords.accommodation'),
    ],
    authors: [{ name: t('creator') }],
    creator: t('creator'),
    metadataBase: new URL(BASE_URL),
    icons: {
      icon: '/assets/xvago.svg',
      shortcut: '/assets/xvago.svg',
    },
    openGraph: {
      type: 'website',
      siteName: t('openGraph.siteName'),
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
}

/**
 * Root locale layout with html/body tags
 * Handles locale validation, direction, fonts, i18n, and all providers
 */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  // Validate locale
  if (!locales.includes(locale as Locale)) {
    notFound()
  }

  // Enable static rendering
  setRequestLocale(locale)

  // Fetch messages on the server
  const messages = await getMessages({ locale })

  // Determine direction and font based on locale
  const dir = getDirection(locale)
  const fontClass = locale === 'he' || locale === 'ar' ? heebo.variable : inter.variable

  return (
    <html lang={locale} dir={dir} className={fontClass} suppressHydrationWarning>
      <head>
        {/* Preconnect for API server (with credentials for cookie-based auth) */}
        {process.env.NEXT_PUBLIC_API_URL && (
          <>
            <link
              rel="preconnect"
              href={process.env.NEXT_PUBLIC_API_URL}
              crossOrigin="use-credentials"
            />
            <link rel="dns-prefetch" href={process.env.NEXT_PUBLIC_API_URL} />
          </>
        )}
      </head>
      <body>
        <NextIntlClientProvider messages={messages} locale={locale}>
          <CoreProviders>{children}</CoreProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
