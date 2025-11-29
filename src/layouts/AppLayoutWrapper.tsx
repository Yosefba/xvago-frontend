import React from 'react';
import { Route, Routes, useLocation, Outlet } from 'react-router-dom';
import { MainLayout } from './MainLayout';
import { ChatProvider } from '../context/ChatContext';
import ChatPage from '../pages/ChatPage';
import { MyBookingsPage } from '../pages/MyBookingsPage';
import { MyFavoritesPage } from '../pages/MyFavoritesPage';
import { ProtectedRoute } from '../components/ProtectedRoute/ProtectedRoute';
import HotelPage from '../components/HotelPage/HotelPage';
import { RegionSearchPage } from '../pages/RegionSearchPage';
import { PaymentPage } from '../pages/PaymentPage';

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
        <Outlet />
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
