import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import bundleAnalyzer from '@next/bundle-analyzer'
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

const withNextIntl = createNextIntlPlugin('./i18n/config.ts')
const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
})

const nextConfig: NextConfig = {
  reactStrictMode: true,
  compress: true,
  async rewrites() {
    return [
      { source: '/sitemap.xml', destination: '/sitemap' },
      { source: '/sitemaps/static.xml', destination: '/sitemaps/static' },
      { source: '/sitemaps/hotels/:chunkId.xml', destination: '/sitemaps/hotels/:chunkId' },
      { source: '/sitemaps/regions/:chunkId.xml', destination: '/sitemaps/regions/:chunkId' },
    ]
  },

  // Optimize package imports for tree-shaking (reduces bundle size significantly)
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'framer-motion',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-select',
      '@radix-ui/react-tooltip',
      '@radix-ui/react-tabs',
      '@radix-ui/react-checkbox',
      '@radix-ui/react-slider',
      '@radix-ui/react-scroll-area',
      '@radix-ui/react-separator',
      '@radix-ui/react-avatar',
      '@radix-ui/react-context-menu',
      '@radix-ui/react-alert-dialog',
      '@radix-ui/react-label',
      '@radix-ui/react-slot',
      'date-fns',
      'lodash',
      'react-icons',
      // Added for additional tree-shaking
      '@stripe/stripe-js',
      '@stripe/react-stripe-js',
      'notistack',
      'react-hook-form',
      '@hookform/resolvers',
      'zustand',
      'embla-carousel-react',
      'react-markdown',
    ],
  },

  images: {
    // Prefer modern formats and constrain quality levels used by next/image
    formats: ['image/avif', 'image/webp'],
    qualities: [50, 55, 60, 65, 75],
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'http',
        hostname: '192.168.10.23',
      },
      {
        protocol: 'https',
        hostname: 'pub-3756e23e43da4393b40eefcae0883911.r2.dev',
      },
      {
        protocol: 'https',
        hostname: 'pixabay.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.pixabay.com',
      },
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
      },
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
      },
      {
        protocol: 'https',
        hostname: '**.googleapis.com',
      },
      {
        protocol: 'https',
        hostname: '**.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: '**.tripadvisor.com',
      },
      {
        protocol: 'https',
        hostname: '**.viator.com',
      },
      {
        protocol: 'https',
        hostname: 'media.tacdn.com',
      },
      {
        protocol: 'https',
        hostname: 'assets.xvago.com',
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

// Initialize OpenNext Cloudflare for local development bindings (dev only)
if (process.env.NODE_ENV === 'development') {
  initOpenNextCloudflareForDev()
}
