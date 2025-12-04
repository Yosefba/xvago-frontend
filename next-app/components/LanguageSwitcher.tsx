"use client";

import { Button, Menu, MenuItem } from '@mui/material';
import { useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/routing';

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
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLocaleChange = (newLocale: 'en' | 'he') => {
    startTransition(() => {
      // The router.replace from next-intl routing handles locale switching
      router.replace(pathname, { locale: newLocale });
    });
    handleClose();
  };

  return (
    <>
      <Button
        onClick={handleClick}
        variant="outlined"
        disabled={isPending}
      >
        {locale === 'en' ? t('languageEnglish') : t('languageHebrew')}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
      >
        <MenuItem
          onClick={() => handleLocaleChange('en')}
          selected={locale === 'en'}
        >
          {t('languageEnglish')}
        </MenuItem>
        <MenuItem
          onClick={() => handleLocaleChange('he')}
          selected={locale === 'he'}
        >
          {t('languageHebrew')}
        </MenuItem>
      </Menu>
    </>
  );
}
