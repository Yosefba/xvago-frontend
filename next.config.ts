import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// Create next-intl plugin
const withNextIntl = createNextIntlPlugin('./i18n/config.ts');

const nextConfig: NextConfig = {
  // Enable React strict mode for better development experience
  reactStrictMode: true,

  // Configure image remote patterns (replaces deprecated domains)
  images: {
    // Disable default Next.js image optimization for Cloudflare
    // Use Cloudflare Images or external image service instead
    unoptimized: true,
    remotePatterns: [
      // Development
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'http',
        hostname: '192.168.10.23',
      },
      // Production - Add your production API domain
      // Uncomment and update with your actual domain:
      // {
      //   protocol: 'https',
      //   hostname: 'api.yourdomain.com',
      // },
      // If you use a CDN or image service, add it here:
      // {
      //   protocol: 'https',
      //   hostname: 'images.yourdomain.com',
      // },
    ],
  },

  // Compiler options for better Emotion support
  compiler: {
    emotion: true,
  },

  // Empty turbopack config to silence migration warning
  turbopack: {},
};

export default withNextIntl(nextConfig);
