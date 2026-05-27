import type { Metadata, Viewport } from 'next'
import { Geist, Heebo, IBM_Plex_Sans_Arabic } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server'
import { locales, getDirection, type Locale } from '@/i18n/shared'
import { notFound } from 'next/navigation'
import '../globals.css'

// Default font for LTR locales using Latin/Cyrillic scripts
const geist = Geist({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-geist',
  display: 'swap',
})

// Hebrew font
const heebo = Heebo({
  subsets: ['hebrew', 'latin'],
  variable: '--font-heebo',
  display: 'swap',
})

// Arabic font
const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-sans-arabic',
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover' as const,
  // Tell browsers to resize layout viewport when keyboard appears (progressive enhancement)
  interactiveWidget: 'resizes-content',
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://xvago.com'
const DEFAULT_OG_IMAGE = '/og-homepage.png'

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
      icon: '/favicon.svg',
      shortcut: '/favicon.ico',
      apple: '/apple-touch-icon.png',
    },
    openGraph: {
      type: 'website',
      siteName: t('openGraph.siteName'),
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      images: [DEFAULT_OG_IMAGE],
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
  const fontStyle =
    locale === 'he' ? heebo.style : locale === 'ar' ? ibmPlexSansArabic.style : geist.style

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning className="h-full">
      <head></head>
      <body className="h-full" style={fontStyle}>
        <NextIntlClientProvider messages={messages} locale={locale}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
