'use client';

import React, { useTransition } from 'react';
import { Box, FormControl, Select, MenuItem, useMediaQuery, useTheme, Typography } from '@mui/material';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/routing';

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
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleLanguageChange = (event: any) => {
    const newValue = event.target.value as LanguageOption;

    // Use next-intl's router to change locale via URL
    startTransition(() => {
      router.replace(pathname, { locale: newValue });
    });
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, m: 0.5 }}>
      <FormControl fullWidth>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'space-between' }}>
          <Typography variant="body2" sx={{ fontWeight: 500, minWidth: '100px' }}>
            {t('settings.language')}
          </Typography>
          <Select
            id="language-select"
            value={locale}
            onChange={handleLanguageChange}
            disabled={isPending}
            native={isMobile}
            slotProps={{
              input: {
                sx: {
                  bgcolor: t => t.palette.grey[200],
                  py: 1,
                  px: 2,
                  fontWeight: 500,
                  ':hover': {
                    bgcolor: t => t.palette.grey[300],
                  },
                },
              },
              notchedOutline: {
                sx: {
                  borderColor: t => t.palette.grey[200],
                  border: 'none',
                  ':hover': {
                    border: 'none',
                    borderColor: t => t.palette.primary.main,
                  },
                },
              },
            }}
          >
            {isMobile ? (
              <>
                <option value="en">{t('settings.languageEnglish')}</option>
                <option value="he">{t('settings.languageHebrew')}</option>
              </>
            ) : (
              [
                <MenuItem key="en" value="en">
                  {t('settings.languageEnglish')}
                </MenuItem>,
                <MenuItem key="he" value="he">
                  {t('settings.languageHebrew')}
                </MenuItem>,
              ]
            )}
          </Select>
        </Box>
      </FormControl>
    </Box>
  );
};
