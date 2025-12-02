import React, { lazy, Suspense } from 'react';
import { ThemeProvider, CssBaseline, Box, CircularProgress } from '@mui/material';
import { AuthProvider, useAuth } from './auth/authContext';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CookiesProvider } from 'react-cookie';
import { theme } from './theme/chatTheme';
import AuthModal from './components/AuthForm/AuthModal';
import { AppLayoutWrapper } from './layouts/AppLayoutWrapper';
import { SearchProvider } from './context/SearchContext';
import { FavoritesProvider } from './context/FavoritesContext';

// Lazy load booking confirmation page
const BookingConfirmationPage = lazy(() =>
  import('./pages/BookingConfirmationPage').then(m => ({ default: m.BookingConfirmationPage }))
);

const PageLoader = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <CircularProgress />
  </Box>
);

function AppContent() {
  const { showAuthModal, closeAuthModal } = useAuth();

  return (
    <>
      <Routes>
        {/* Routes with persistent sidebar */}
        <Route path="/*" element={<AppLayoutWrapper />} />
        {/* Routes without sidebar */}
        <Route
          path="/booking/:bookingReference"
          element={
            <Suspense fallback={<PageLoader />}>
              <BookingConfirmationPage />
            </Suspense>
          }
        />
      </Routes>
      <AuthModal open={showAuthModal} onClose={closeAuthModal} />
    </>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <CookiesProvider>
        <BrowserRouter>
          <AuthProvider>
            <FavoritesProvider>
              <SearchProvider>
                <AppContent />
              </SearchProvider>
            </FavoritesProvider>
          </AuthProvider>
        </BrowserRouter>
      </CookiesProvider>
    </ThemeProvider>
  );
}

export default App;
