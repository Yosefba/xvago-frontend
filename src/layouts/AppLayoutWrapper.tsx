import React, { lazy, Suspense } from 'react';
import { Route, Routes, useLocation, Outlet } from 'react-router-dom';
import { MainLayout } from './MainLayout';
import { ChatProvider } from '../context/ChatContext';
import { ProtectedRoute } from '../components/ProtectedRoute/ProtectedRoute';
import { Box, CircularProgress } from '@mui/material';

// Lazy load page components for better code splitting
const ChatPage = lazy(() => import('../pages/ChatPage'));
const MyBookingsPage = lazy(() => import('../pages/MyBookingsPage').then(m => ({ default: m.MyBookingsPage })));
const MyFavoritesPage = lazy(() => import('../pages/MyFavoritesPage').then(m => ({ default: m.MyFavoritesPage })));
const HotelPage = lazy(() => import('../components/HotelPage/HotelPage'));
const RegionSearchPage = lazy(() => import('../pages/RegionSearchPage').then(m => ({ default: m.RegionSearchPage })));
const PaymentPage = lazy(() => import('../pages/PaymentPage').then(m => ({ default: m.PaymentPage })));

// Loading fallback component
const PageLoader = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <CircularProgress />
  </Box>
);

/**
 * Wrapper component that provides ChatContext to all chat routes.
 * Placed inside Routes so it has access to route params.
 */
const ChatLayoutWrapper: React.FC = () => {
  const location = useLocation();

  // Determine page title based on route
  const getPageTitle = () => {
    if (location.pathname.startsWith('/my-bookings')) {
      return 'My Bookings';
    }
    if (location.pathname.startsWith('/my-favorites')) {
      return 'My Favorites';
    }
    return undefined; // ChatPage will use the chat title
  };
  return (
    <ChatProvider>
      <MainLayout pageTitle={getPageTitle()}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </MainLayout>
    </ChatProvider>
  );
};

/**
 * This wrapper component maintains the sidebar state across route changes
 * by keeping the MainLayout mounted and only switching the page content
 */
export const AppLayoutWrapper: React.FC = () => {
  const location = useLocation();

  return (
    <Routes location={location}>
      <Route element={<ChatLayoutWrapper />}>
        <Route path="/" element={<ChatPage />} />
        <Route path="/chats/:chatId" element={<ChatPage />} />
        <Route path="/chats/:chatId/:messageId/hotels" element={<ChatPage />} />
        <Route path="/chats/:chatId/:messageId/hotels/:hotelId" element={<ChatPage />} />
        <Route path="/chats/:chatId/:messageId/hotels/:hotelId/payment" element={<ChatPage />} />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyBookingsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/hotels/:hotelId" element={<HotelPage />} />
        <Route path="/hotels/:hotelId/payment" element={<PaymentPage />} />
        <Route path="/hotels/:countryName/:regionName/:regionId" element={<RegionSearchPage />} />
        <Route path="/hotels/:countryName/:regionName/:regionId/:hotelId" element={<HotelPage />} />
        <Route path="/hotels/:countryName/:regionName/:regionId/:hotelId/payment" element={<PaymentPage />} />

        <Route
          path="/my-favorites"
          element={
            <ProtectedRoute>
              <MyFavoritesPage />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
};
