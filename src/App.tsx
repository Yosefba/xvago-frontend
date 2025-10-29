import React from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { AuthProvider, useAuth } from './auth/authContext';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CookiesProvider } from 'react-cookie';
import { ChatProvider } from './context/ChatContext';
import ChatPage from './pages/ChatPage';
import { theme } from './theme/chatTheme';
import AuthModal from './components/AuthForm/AuthModal';

function AppContent() {
    const { showAuthModal, closeAuthModal } = useAuth();

    return (
        <>
            <Routes>
                <Route
                    path="/"
                    element={
                        <ChatProvider>
                            <ChatPage />
                        </ChatProvider>
                    }
                />
                <Route
                    path="/chats/:chatId"
                    element={
                        <ChatProvider>
                            <ChatPage />
                        </ChatProvider>
                    }
                />
                <Route
                    path="/chats/:chatId/:messageId/hotels"
                    element={
                        <ChatProvider>
                            <ChatPage />
                        </ChatProvider>
                    }
                />
                <Route
                    path="/chats/:chatId/:messageId/hotels/:hotelId"
                    element={
                        <ChatProvider>
                            <ChatPage />
                        </ChatProvider>
                    }
                />
                <Route
                    path="/chats/:chatId/:messageId/hotels/:hotelId/payment"
                    element={
                        <ChatProvider>
                            <ChatPage />
                        </ChatProvider>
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
                        <AppContent />
                    </AuthProvider>
                </BrowserRouter>
            </CookiesProvider>
        </ThemeProvider>
    );
}

export default App;
