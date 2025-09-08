import React from 'react';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { GoogleOAuthProvider } from '@react-oauth/google';
import AuthForm from './components/AuthForm/AuthForm';
import { AuthProvider, useAuth } from './auth/authContext';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CookiesProvider } from 'react-cookie';
import { ChatProvider } from './context/ChatContext';
import ChatPage from './pages/ChatPage';
import hotelTheme from './theme/chatTheme';
import theme from './theme/chatTheme';

function App() {
    return (
        <ThemeProvider theme={theme}>
                <CookiesProvider>
                    <BrowserRouter>
                        <AuthProvider>
                            <CssBaseline />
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
                                    path="/chats/:chatId?/:messageId?/:hotelId?"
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
