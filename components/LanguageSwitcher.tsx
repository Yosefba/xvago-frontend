'use client'

import { useState, useTransition } from 'react'
import { Languages, Check } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter, usePathname } from '@/i18n/routing'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

/**
 * Language switcher component
 * Allows users to switch between English and Hebrew using URL-based locale routing
 */
export default function LanguageSwitcher() {
  const router = useRouter()
  const pathname = usePathname()
  const locale = useLocale()
  const t = useTranslations('settings')
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)

  const handleLocaleChange = (newLocale: string) => {
    startTransition(() => {
      router.replace(pathname, { locale: newLocale })
    })
    setOpen(false)
  }

  const localeNames: Record<string, string> = {
    en: t('languageEnglish'),
    he: t('languageHebrew'),
    uk: t('languageUkrainian'),
    cs: t('languageCzech'),
    ar: t('languageArabic'),
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          className="gap-2"
          aria-label="Select language"
        >
          <Languages className="h-4 w-4" />
          <span className="font-medium">{localeNames[locale] || locale}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        {Object.entries(localeNames).map(([key, name]) => (
          <DropdownMenuItem
            key={key}
            onClick={() => handleLocaleChange(key)}
            className="flex items-center justify-between gap-2 text-sm"
          >
            <span>{name}</span>
            <Check
              className={`text-primary h-4 w-4 ${locale === key ? 'opacity-100' : 'opacity-0'}`}
              aria-hidden={locale !== key}
            />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
