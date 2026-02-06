import type { MetadataRoute } from 'next'
import { getTranslations } from 'next-intl/server'

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  // Note: Manifest is shared across all locales
  // We default to English for the manifest metadata
  const t = await getTranslations({ locale: 'en', namespace: 'manifest' })

  return {
    name: t('name'),
    short_name: t('shortName'),
    description: t('description'),
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#6366f1',
    icons: [
      {
        src: '/assets/xvago.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/assets/Xvago-X.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/assets/Xvago.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
