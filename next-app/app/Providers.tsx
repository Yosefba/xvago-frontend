'use client';

import { ThemeProvider, CssBaseline } from '@mui/material';
import { CookiesProvider } from 'react-cookie';
import theme from '@/theme/chatTheme';
import { AuthProvider } from '@/contexts/authContext';

/**
 * Client-side providers wrapper for the Next.js app
 * This component wraps the app with:
 * - MUI Theme Provider
 * - CSS Baseline (MUI normalization)
 * - Cookies Provider for cookie management
 * - Auth Provider for authentication state
 *
 * Note: Additional context providers (Search, Favorites, Chat) will be added later
 * Note: i18n is handled by NextIntlClientProvider in [locale]/layout.tsx
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CookiesProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          {children}
        </AuthProvider>
      </ThemeProvider>
    </CookiesProvider>
  );
}
