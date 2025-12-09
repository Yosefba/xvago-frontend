import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/config.ts');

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
  output: 'standalone',
  // Remove or comment out for Cloudflare deployment
  // compiler: {
  //   emotion: true,
  // },

  // Remove turbopack config for production
  // turbopack: {},
};

export default withNextIntl(nextConfig);
