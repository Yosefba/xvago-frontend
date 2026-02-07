import { defineRouting } from 'next-intl/routing'
import { createNavigation } from 'next-intl/navigation'

export const routing = defineRouting({
  // All supported locales
  locales: ['en', 'he', 'uk', 'cs', 'ar'],

  // Default locale
  defaultLocale: 'en',

  // Always show locale prefix in URL
  localePrefix: 'always',
})

// Lightweight wrappers around Next.js' navigation APIs
// that will consider the routing configuration
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing)
