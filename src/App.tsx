import React from 'react';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { chatTheme, mutedTheme } from './theme/chatTheme';
import { GoogleOAuthProvider } from '@react-oauth/google';
import AuthForm from './components/AuthForm/AuthForm';
import { AuthProvider, useAuth } from './auth/authContext';
import { SnackbarProvider } from 'notistack';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CookiesProvider } from 'react-cookie';
import { ChatProvider } from './context/ChatContext';
import ChatPage from './pages/ChatPage';

const RequireAuth = ({ children }: { children: JSX.Element }) => {
  const { user, loading } = useAuth();

  if (loading) {
    // You can render a skeleton or spinner here
    return <div>Loading…</div>;
  }

  console.log(user);
  return user ? children : <Navigate to="/login" replace />;
};



function App() {
  return (
    <ThemeProvider theme={chatTheme}>
      <SnackbarProvider>
        <CookiesProvider>
          <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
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
                    path="/chats/:chatId?"
                    element={
                      <ChatProvider>
                        <ChatPage />
                      </ChatProvider>
                    }
                  />
                  <Route path="/login" element={<AuthForm />} />
                </Routes>
              </AuthProvider>
            </BrowserRouter>
          </GoogleOAuthProvider>
        </CookiesProvider>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;
