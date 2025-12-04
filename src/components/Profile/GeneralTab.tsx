import React from 'react';
import { Box, FormControl, Select, MenuItem, useMediaQuery, useTheme, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

type LanguageOption = 'system' | 'en' | 'he';

interface GeneralTabProps {
  // No form props needed since language changes are applied immediately
}

export const GeneralTab: React.FC<GeneralTabProps> = () => {
  const { i18n, t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Get the current language setting from localStorage, defaulting to 'system'
  const getCurrentLanguageSetting = (): LanguageOption => {
    const stored = localStorage.getItem('languageSetting');
    if (stored === 'en' || stored === 'he') {
      return stored;
    }
    return 'system';
  };

  const [languageSetting, setLanguageSetting] = React.useState<LanguageOption>(getCurrentLanguageSetting);

  const handleLanguageChange = (event: any) => {
    const newValue = event.target.value as LanguageOption;
    setLanguageSetting(newValue);

    if (newValue === 'system') {
      // Remove the setting to let browser detection take over
      localStorage.removeItem('languageSetting');
      // Detect browser language and set it
      const browserLang = navigator.language.split('-')[0];
      const supportedLang = browserLang === 'he' ? 'he' : 'en';
      i18n.changeLanguage(supportedLang);
    } else {
      // Set explicit language
      localStorage.setItem('languageSetting', newValue);
      i18n.changeLanguage(newValue);
    }

    // Set document direction for RTL languages
    // if (newValue === 'he' || (newValue === 'system' && navigator.language.startsWith('he'))) {
    //   document.documentElement.dir = 'rtl';
    // } else {
    //   document.documentElement.dir = 'ltr';
    // }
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
            value={languageSetting}
            onChange={handleLanguageChange}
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
                <option value="system">{t('settings.languageSystem')}</option>
                <option value="en">{t('settings.languageEnglish')}</option>
                <option value="he">{t('settings.languageHebrew')}</option>
              </>
            ) : (
              [
                <MenuItem key="system" value="system">
                  {t('settings.languageSystem')}
                </MenuItem>,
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
