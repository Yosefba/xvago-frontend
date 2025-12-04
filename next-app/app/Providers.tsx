'use client';

import { ThemeProvider, CssBaseline } from '@mui/material';
import { CookiesProvider } from 'react-cookie';
import theme from '@/theme/chatTheme';

/**
 * Client-side providers wrapper for the Next.js app
 * This component wraps the app with:
 * - MUI Theme Provider
 * - CSS Baseline (MUI normalization)
 * - Cookies Provider for cookie management
 *
 * Note: Context providers (Auth, Search, Favorites, Chat) will be added in Phase 2
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CookiesProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </CookiesProvider>
  );
}
