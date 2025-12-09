'use client';

import React, { useTransition, useEffect, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/routing';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTheme } from 'next-themes';
import { Moon, Sun, Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';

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
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLanguageChange = (newValue: string) => {
    // Use next-intl's router to change locale via URL
    startTransition(() => {
      router.replace(pathname, { locale: newValue as LanguageOption });
    });
  };

  const ThemeBadge = ({ value, label, icon: Icon }: { value: string; label: string; icon: React.ElementType }) => {
    const isActive = theme === value;
    return (
      <button
        onClick={() => setTheme(value)}
        className={cn(
          'focus-visible:ring-ring flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border-2 p-4 transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          isActive
            ? 'border-primary bg-primary/5 text-primary'
            : 'bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground border-transparent',
        )}
        type="button"
        aria-label={`Select ${label} theme`}
        aria-pressed={isActive}
      >
        <Icon className={cn('h-8 w-8', isActive && 'fill-current')} />
        <span className="text-sm font-semibold">{label}</span>
      </button>
    );
  };

  return (
    <div className="text-foreground flex flex-col gap-6 px-2 py-2 text-sm leading-6">
      {/* <div className="flex items-center justify-between gap-2">
        <span className="text-foreground min-w-[100px] text-sm font-medium">{t('settings.language')}</span>
        <Select value={locale} onValueChange={handleLanguageChange} disabled={isPending}>
          <SelectTrigger className="dark:bg-muted dark:hover:bg-muted/80 bg-muted hover:bg-muted/80 w-auto cursor-pointer rounded-xl border-none px-4 py-2 font-medium transition-colors">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="z-1500">
            <SelectItem value="en">{t('settings.languageEnglish')}</SelectItem>
            <SelectItem value="he">{t('settings.languageHebrew')}</SelectItem>
          </SelectContent>
        </Select>
      </div> */}

      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">{t('settings.theme')}</span>
        {mounted ? (
          <div className="flex w-full gap-3">
            <ThemeBadge value="light" label={t('settings.themeLight')} icon={Sun} />
            <ThemeBadge value="dark" label={t('settings.themeDark')} icon={Moon} />
            <ThemeBadge value="system" label={t('settings.themeSystem')} icon={Monitor} />
          </div>
        ) : (
          <div className="bg-muted/20 h-[104px] w-full animate-pulse rounded-2xl" />
        )}
      </div>
    </div>
  );
};
