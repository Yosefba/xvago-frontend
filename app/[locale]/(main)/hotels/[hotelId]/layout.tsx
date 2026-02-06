import type { ReactNode } from 'react'

/**
 * Hotel page layout with Mapbox preconnects
 * These preconnects are scoped to hotel pages where the map is actually used
 */
export default function HotelLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* Preconnects for Mapbox (used in MapSection) */}
      <link rel="preconnect" href="https://api.mapbox.com" />
      <link rel="dns-prefetch" href="https://api.mapbox.com" />
      <link rel="preconnect" href="https://events.mapbox.com" />
      <link rel="dns-prefetch" href="https://events.mapbox.com" />
      {children}
    </>
  )
}
