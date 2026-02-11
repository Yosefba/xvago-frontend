import { defaultLocale, locales } from '@/i18n/config'

function normalizePath(path: string): string {
  if (!path) return '/'
  const withLeadingSlash = path.startsWith('/') ? path : `/${path}`
  return withLeadingSlash === '/' ? '/' : withLeadingSlash.replace(/\/+$/, '')
}

export function buildLocalePath(path: string, locale: string): string {
  const normalizedPath = normalizePath(path)

  if (locale === defaultLocale) {
    return normalizedPath
  }

  if (normalizedPath === '/') {
    return `/${locale}`
  }

  return `/${locale}${normalizedPath}`
}

export function buildLocaleAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = {}

  for (const locale of locales) {
    languages[locale] = buildLocalePath(path, locale)
  }

  languages['x-default'] = buildLocalePath(path, defaultLocale)

  return languages
}
