'use client'

import { useState, useTransition } from 'react'
import { Languages, Check } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter, usePathname } from '@/i18n/routing'
import { getLocaleOptions, type Locale } from '@/i18n/shared'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

/**
 * Language switcher component
 * Allows users to switch between all supported locales using URL-based locale routing
 */
export default function LanguageSwitcher() {
  const router = useRouter()
  const pathname = usePathname()
  const locale = useLocale()
  const t = useTranslations('settings')
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)
  const localeOptions = getLocaleOptions(t)

  const handleLocaleChange = (newLocale: Locale) => {
    startTransition(() => {
      router.replace(pathname, { locale: newLocale })
    })
    setOpen(false)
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
          <span className="font-medium">
            {localeOptions.find(option => option.code === locale)?.label || locale}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        {localeOptions.map(({ code, label }) => (
          <DropdownMenuItem
            key={code}
            onClick={() => handleLocaleChange(code)}
            className="flex items-center justify-between gap-2 text-sm"
          >
            <span>{label}</span>
            <Check
              className={`text-primary h-4 w-4 ${locale === code ? 'opacity-100' : 'opacity-0'}`}
              aria-hidden={locale !== code}
            />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
