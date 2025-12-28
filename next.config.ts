import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import bundleAnalyzer from '@next/bundle-analyzer'

const withNextIntl = createNextIntlPlugin('./i18n/config.ts')
const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
})

const nextConfig: NextConfig = {
  reactStrictMode: true,

  images: {
    unoptimized: true, // ✅ Correct for Cloudflare
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'http',
        hostname: '192.168.10.23',
      },
    ],
  },
  // Remove or comment out for Cloudflare deployment
  // compiler: {
  //   emotion: true,
  // },

  // Remove turbopack config for production
  // turbopack: {},
}

export default withBundleAnalyzer(withNextIntl(nextConfig))
