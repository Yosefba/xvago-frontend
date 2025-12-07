'use client';

import React, { useTransition } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/routing';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
type LanguageOption = 'en' | 'he';

interface GeneralTabProps {
  // No form props needed since language changes are applied immediately
}

export const GeneralTab: React.FC<GeneralTabProps> = () => {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const handleLanguageChange = (newValue: string) => {
    // Use next-intl's router to change locale via URL
    startTransition(() => {
      router.replace(pathname, { locale: newValue as LanguageOption });
    });
  };

  return (
    <div className="flex flex-col gap-2 p-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium min-w-[100px]">{t('settings.language')}</span>
        <Select value={locale} onValueChange={handleLanguageChange} disabled={isPending}>
          <SelectTrigger className="bg-gray-200 hover:bg-gray-300 border-none font-medium py-2 px-4 transition-colors cursor-pointer w-auto rounded-xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="z-1500">
            <SelectItem value="en">{t('settings.languageEnglish')}</SelectItem>
            <SelectItem value="he">{t('settings.languageHebrew')}</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
