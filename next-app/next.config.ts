import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// Create next-intl plugin
const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  // Enable React strict mode for better development experience
  reactStrictMode: true,

  // Configure image remote patterns (replaces deprecated domains)
  images: {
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

  // Enable experimental features for better performance
  experimental: {
    // Optimize package imports for faster builds
    optimizePackageImports: ['@mui/material', '@mui/icons-material'],
  },

  // Compiler options for better Emotion support
  compiler: {
    emotion: true,
  },

  // Empty turbopack config to silence migration warning
  turbopack: {},
};

export default withNextIntl(nextConfig);
