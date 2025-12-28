import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Xvago - AI Travel Assistant',
    short_name: 'Xvago',
    description: 'Your intelligent travel companion for hotel search and bookings',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#6366f1',
    icons: [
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
