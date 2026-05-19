'use client'

import React, { useEffect, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { Moon, Sun, Monitor } from 'lucide-react'
import { usePathname, useRouter } from '@/i18n/routing'
import { getLocaleOptions, type Locale } from '@/i18n/shared'
import { cn } from '@/lib/utils'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  normalizeCurrency,
  type SupportedCurrency,
} from '@/lib/currency/constants'
import { useSelectedCurrency } from '@/lib/hooks/use-selected-currency'
import { useChangeCurrency } from '@/lib/hooks/use-change-currency'
import { formatCurrencyParts } from '@/lib/currency/display'
import { useCurrencies } from '@/lib/hooks/use-currencies'

interface GeneralTabProps {
  showGuestSignIn?: boolean
  onGuestSignIn?: () => void
  guestSignInMessage?: string
}

interface ThemeBadgeProps {
  value: string
  label: string
  icon: React.ElementType
  theme: string | undefined
  setTheme: (value: string) => void
}

function getCurrencyDisplayName(currency: SupportedCurrency, locale: string): string {
  try {
    return new Intl.DisplayNames(locale, { type: 'currency' }).of(currency) ?? currency
  } catch {
    return currency
  }
}

const ThemeBadge: React.FC<ThemeBadgeProps> = ({ value, label, icon: Icon, theme, setTheme }) => {
  const isActive = theme === value
  return (
    <button
      onClick={() => setTheme(value)}
      className={cn(
        'focus-visible:ring-ring flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border-2 p-4 transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        isActive
          ? 'border-primary bg-primary/5 text-primary'
          : 'bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer border-transparent'
      )}
      type="button"
      aria-label={`Select ${label} theme`}
      aria-pressed={isActive}
    >
      <Icon className={cn('h-8 w-8', isActive && 'fill-current')} />
      <span className="text-sm font-semibold">{label}</span>
    </button>
  )
}

export const GeneralTab: React.FC<GeneralTabProps> = ({
  showGuestSignIn = false,
  onGuestSignIn,
  guestSignInMessage,
}) => {
  const t = useTranslations()
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = React.useTransition()
  const { theme, setTheme } = useTheme()
  const selectedCurrency = useSelectedCurrency()
  const { changeCurrency, isPending: isChangingCurrency } = useChangeCurrency()
  const { data: currenciesData, isLoading: isLoadingCurrencies } = useCurrencies()
  const [mounted, setMounted] = useState(false)
  const popularCurrencies = React.useMemo<SupportedCurrency[]>(() => ['EUR', 'USD', 'GBP'], [])
  const popularCurrencySet = React.useMemo(() => new Set(popularCurrencies), [popularCurrencies])
  const localeOptions = React.useMemo(() => getLocaleOptions(key => t(`settings.${key}`)), [t])
  const currencies = React.useMemo(() => {
    const fetched = currenciesData?.data ?? []
    return fetched.includes(selectedCurrency) ? fetched : [selectedCurrency, ...fetched]
  }, [currenciesData?.data, selectedCurrency])
  const availableCurrencySet = React.useMemo(() => new Set(currencies), [currencies])
  const availablePopularCurrencies = React.useMemo(
    () => popularCurrencies.filter(currency => availableCurrencySet.has(currency)),
    [availableCurrencySet, popularCurrencies]
  )
  const otherCurrencies = React.useMemo(
    () => currencies.filter(currency => !popularCurrencySet.has(currency)),
    [currencies, popularCurrencySet]
  )

  const getCurrencyLabel = (currency: SupportedCurrency) => {
    const token = formatCurrencyParts(0, currency, locale)?.currencyToken ?? currency
    const displayName = getCurrencyDisplayName(currency, locale)
    return `${currency} - ${displayName} (${token})`
  }

  const handleLanguageChange = (value: Locale) => {
    startTransition(() => {
      router.replace(pathname, { locale: value })
    })
  }

  const handleCurrencyChange = async (value: string) => {
    if (isChangingCurrency) return

    const currency = normalizeCurrency(value)
    if (currency === selectedCurrency) return

    try {
      await changeCurrency(currency)
    } catch (error) {
      console.error('Failed to update currency preference', error)
    }
  }

  // Avoid hydration mismatch - defer setState to avoid synchronous setState in effect
  useEffect(() => {
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        setMounted(true)
      })
    }
  }, [])

  return (
    <div className="text-foreground flex flex-col gap-6 px-2 py-2 text-sm leading-6">
      <div className="flex items-center justify-between gap-2">
        <span className="text-foreground min-w-[100px] text-sm font-medium">
          {t('settings.language')}
        </span>
        <Select value={locale} onValueChange={handleLanguageChange} disabled={isPending}>
          <SelectTrigger
            className="notranslate dark:bg-muted dark:hover:bg-muted/80 bg-muted hover:bg-muted/80 w-auto cursor-pointer rounded-xl border-none px-4 py-2 font-medium transition-colors"
            translate="no"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="notranslate z-1500" translate="no">
            {localeOptions.map(({ code, label }) => (
              <SelectItem key={code} value={code}>
                <span>{label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-foreground min-w-[100px] text-sm font-medium">
          {t('settings.currency')}
        </span>
        <Select
          value={selectedCurrency}
          onValueChange={handleCurrencyChange}
          disabled={isPending || isChangingCurrency || isLoadingCurrencies}
        >
          <SelectTrigger
            className="notranslate dark:bg-muted dark:hover:bg-muted/80 bg-muted hover:bg-muted/80 w-auto min-w-[120px] cursor-pointer rounded-xl border-none px-4 py-2 font-medium transition-colors"
            translate="no"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="notranslate z-1500" translate="no">
            <SelectGroup>
              <SelectLabel>
                <span>{t('settings.currencyPopular')}</span>
              </SelectLabel>
              {availablePopularCurrencies.map(currency => (
                <SelectItem key={currency} value={currency}>
                  <span>{getCurrencyLabel(currency)}</span>
                </SelectItem>
              ))}
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>
                <span>{t('settings.currencyOther')}</span>
              </SelectLabel>
              {otherCurrencies.map(currency => (
                <SelectItem key={currency} value={currency}>
                  <span>{getCurrencyLabel(currency)}</span>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">{t('settings.theme')}</span>
        {mounted ? (
          <div className="flex w-full gap-3">
            <ThemeBadge
              value="light"
              label={t('settings.themeLight')}
              icon={Sun}
              theme={theme}
              setTheme={setTheme}
            />
            <ThemeBadge
              value="dark"
              label={t('settings.themeDark')}
              icon={Moon}
              theme={theme}
              setTheme={setTheme}
            />
            <ThemeBadge
              value="system"
              label={t('settings.themeSystem')}
              icon={Monitor}
              theme={theme}
              setTheme={setTheme}
            />
          </div>
        ) : (
          <div className="bg-muted/20 h-[104px] w-full animate-pulse rounded-2xl" />
        )}
      </div>

      {showGuestSignIn && onGuestSignIn && (
        <div className="border-border mt-2 rounded-2xl border p-4">
          {guestSignInMessage && (
            <p className="text-muted-foreground mb-3 text-sm leading-5">{guestSignInMessage}</p>
          )}
          <button
            type="button"
            onClick={onGuestSignIn}
            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors"
          >
            {t('auth.signIn')}
          </button>
        </div>
      )}
    </div>
  )
}
