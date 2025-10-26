import React from 'react';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { GoogleOAuthProvider } from '@react-oauth/google';
import AuthForm from './components/AuthForm/AuthForm';
import { AuthProvider, useAuth } from './auth/authContext';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CookiesProvider } from 'react-cookie';
import { ChatProvider } from './context/ChatContext';
import ChatPage from './pages/ChatPage';
import { theme } from './theme/chatTheme';

function App() {
    return (
        <ThemeProvider theme={theme}>
                            <CssBaseline />
                <CookiesProvider>
                    <BrowserRouter>
                        <AuthProvider>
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

                                <Route
                                    path="/login"
                                    element={
                                        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
                                            <AuthForm />
                                        </GoogleOAuthProvider>
                                    }
                                />
                            </Routes>
                        </AuthProvider>
                    </BrowserRouter>
                </CookiesProvider>
        </ThemeProvider>
    );
}

export default App;
