import type { MetadataRoute } from 'next'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://xvago.com'

const AI_BOT_USER_AGENTS = [
  'Amazonbot',
  'Applebot-Extended',
  'Bytespider',
  'CCBot',
  'ClaudeBot',
  'GPTBot',
  'Google-Extended',
  'meta-externalagent',
  'meta-webindexer',
] as const

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: 'Googlebot',
        allow: ['/_next/static/', '/_next/image', '/'],
      },
      {
        userAgent: '*',
        allow: ['/_next/static/', '/_next/image'],
        disallow: ['/_next/data/', '/_next/', '/api/', '/booking/'],
      },
      ...AI_BOT_USER_AGENTS.map(userAgent => ({
        userAgent,
        disallow: '/',
      })),
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  }
}
