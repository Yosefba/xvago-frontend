'use client';

import { Typography, Button, Box, Container, Chip } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useTranslations } from 'next-intl';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useAuth } from '@/contexts/authContext';

export default function Home() {
  const theme = useTheme();
  const t = useTranslations();
  const { user, openAuthModal, logout } = useAuth();

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <Typography variant="h1" color="primary" gutterBottom>
          Xvago
        </Typography>

        <Typography variant="h4" color="text.secondary" textAlign="center">
          Next.js Migration - Phase 3 Complete
        </Typography>

        {/* Authentication Status */}
        <Box sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2, width: '100%' }}>
          <Typography variant="h6" gutterBottom>
            Authentication Status
          </Typography>
          {user ? (
            <Box>
              <Typography variant="body1" paragraph>
                Logged in as: <strong>{user.firstName || user.email}</strong>
              </Typography>
              <Button variant="outlined" color="error" onClick={logout}>
                Logout
              </Button>
            </Box>
          ) : (
            <Box>
              <Typography variant="body2" color="text.secondary" paragraph>
                Not logged in
              </Typography>
              <Button variant="contained" color="primary" onClick={() => openAuthModal()}>
                Login / Sign Up
              </Button>
            </Box>
          )}
        </Box>

        <Box sx={{ my: 4 }}>
          <Typography variant="body1" paragraph>
            ✅ Next.js 15 with App Router
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ TypeScript configuration
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ Material-UI theme ported
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ Global styles migrated
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ Environment variables configured
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ Provider structure established
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ API client configured
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ Authentication context ported
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ Route protection middleware
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ i18n with next-intl
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ Login/Logout functionality <Chip label="NEW" color="success" size="small" />
          </Typography>
        </Box>

        <Box sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2, width: '100%' }}>
          <Typography variant="h6" gutterBottom>
            {t('settings.language')}
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Test the language switcher below. Translations are working!
          </Typography>
          <LanguageSwitcher />
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2">
              {t('sidebar.myBookings')} | {t('sidebar.myFavorites')} | {t('auth.login')}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="contained" color="primary">
            Primary Button
          </Button>
          <Button variant="outlined" color="secondary">
            Secondary Button
          </Button>
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ mt: 4 }}>
          Theme Primary: {theme.palette.primary.main}
        </Typography>
      </Box>
    </Container>
  );
}
