import React from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { ChatProvider } from '../context/ChatContext';
import { MainLayout } from './MainLayout';
import ChatPage from '../pages/ChatPage';
import { MyBookingsPage } from '../pages/MyBookingsPage';

/**
 * This wrapper component maintains the sidebar state across route changes
 * by keeping the MainLayout mounted and only switching the page content
 */
export const AppLayoutWrapper: React.FC = () => {
  const location = useLocation();

  // Determine page title based on route
  const getPageTitle = () => {
    if (location.pathname.startsWith('/my-bookings')) {
      return 'My Bookings';
    }
    return undefined; // ChatPage will use the chat title
  };

  return (
    <ChatProvider>
      <MainLayout pageTitle={getPageTitle()}>
        <Routes location={location}>
          <Route path="/" element={<ChatPage />} />
          <Route path="/chats/:chatId" element={<ChatPage />} />
          <Route path="/chats/:chatId/:messageId/hotels" element={<ChatPage />} />
          <Route path="/chats/:chatId/:messageId/hotels/:hotelId" element={<ChatPage />} />
          <Route path="/chats/:chatId/:messageId/hotels/:hotelId/payment" element={<ChatPage />} />
          <Route path="/my-bookings" element={<MyBookingsPage />} />
        </Routes>
      </MainLayout>
    </ChatProvider>
  );
};
