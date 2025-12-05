import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Xvago - AI Travel Assistant",
  description: "Your intelligent travel companion for hotel search and bookings",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning>
      <head>
        {/* Mapbox GL CSS */}
        <link
          href="https://api.mapbox.com/mapbox-gl-js/v3.14.0/mapbox-gl.css"
          rel="stylesheet"
        />
        {/* GLightbox CSS */}
        <link
          href="https://cdn.jsdelivr.net/npm/glightbox@3.3.0/dist/css/glightbox.min.css"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
