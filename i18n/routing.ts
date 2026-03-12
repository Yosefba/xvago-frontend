import { defineRouting } from 'next-intl/routing'
import { createNavigation } from 'next-intl/navigation'
import { defaultLocale, locales } from './shared'

export const routing = defineRouting({
  // All supported locales
  locales,

  // Default locale
  defaultLocale,

  // Keep default locale unprefixed to avoid extra / -> /en redirect on first load
  localePrefix: 'as-needed',

  // Prevent locale detection redirects on landing; use explicit locale routing instead
  localeDetection: true,
})

// Lightweight wrappers around Next.js' navigation APIs
// that will consider the routing configuration
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing)
