"use client";

import { useState, useTransition } from 'react';
import { Languages, Check } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/routing';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

/**
 * Language switcher component
 * Allows users to switch between English and Hebrew using URL-based locale routing
 */
export default function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations('settings');
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const handleLocaleChange = (newLocale: 'en' | 'he') => {
    startTransition(() => {
      // The router.replace from next-intl routing handles locale switching
      router.replace(pathname, { locale: newLocale });
    });
    setOpen(false);
  };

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
            {locale === 'en' ? t('languageEnglish') : t('languageHebrew')}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuItem
          onClick={() => handleLocaleChange('en')}
          className="flex items-center justify-between gap-2 text-sm"
        >
          <span>{t('languageEnglish')}</span>
          <Check
            className={`h-4 w-4 text-primary ${locale === 'en' ? 'opacity-100' : 'opacity-0'}`}
            aria-hidden={locale !== 'en'}
          />
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleLocaleChange('he')}
          className="flex items-center justify-between gap-2 text-sm"
        >
          <span>{t('languageHebrew')}</span>
          <Check
            className={`h-4 w-4 text-primary ${locale === 'he' ? 'opacity-100' : 'opacity-0'}`}
            aria-hidden={locale !== 'he'}
          />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
