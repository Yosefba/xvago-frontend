import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { ChatView } from '@/components/ChatView/ChatView'
import { HomepageJsonLd } from '@/components/SEO'
import { getPopularDestinations } from '@/lib/api/destinations'
import { buildLocaleAlternates, buildLocalePath } from '@/lib/seo/locale-paths'

type HomePageProps = {
  params: Promise<{ locale: string }>
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://xvago.com'
const HOMEPAGE_OG_IMAGE = '/og-homepage.png'

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'homepage.metadata' })

  const title = t('title')
  const description = t('description')
  const canonicalPath = buildLocalePath('/', locale)
  const brandedTitle = `${title} | Xvago`

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: buildLocaleAlternates('/'),
    },
    openGraph: {
      title: brandedTitle,
      description,
      type: 'website',
      locale,
      url: canonicalPath,
      images: [{ url: HOMEPAGE_OG_IMAGE, width: 1200, height: 630, alt: t('imageAlt') }],
    },
    twitter: {
      card: 'summary_large_image',
      title: brandedTitle,
      description,
      images: [HOMEPAGE_OG_IMAGE],
    },
  }
}

export default async function Home({ params }: HomePageProps) {
  const { locale } = await params
  const popularDestinations = await getPopularDestinations(locale).catch(() => null)
  const canonicalPath = buildLocalePath('/', locale)
  const canonicalUrl = new URL(canonicalPath, BASE_URL).toString()
  const logoUrl = new URL('/social-avatar-1024.png', BASE_URL).toString()

  return (
    <>
      <HomepageJsonLd locale={locale} url={canonicalUrl} logoUrl={logoUrl} />

      <ChatView initialPopularDestinations={popularDestinations} />
    </>
  )
}
