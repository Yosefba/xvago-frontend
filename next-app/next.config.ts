import type { NextConfig } from "next";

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

export default nextConfig;
