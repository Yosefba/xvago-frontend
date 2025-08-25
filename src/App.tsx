import React from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { chatTheme } from "./theme/chatTheme";
import { ChatInterface } from "./components/ChatInterface";
import { GoogleOAuthProvider } from "@react-oauth/google";
import AuthForm from "./components/AuthForm/AuthForm";
import { AuthProvider, useAuth } from "./auth/authContext";
import { SnackbarProvider } from "notistack";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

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
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
          <AuthProvider>
            <BrowserRouter>
              <CssBaseline />
              <Routes>
                <Route path="/" element={<ChatInterface />} />
                <Route path="/login" element={<AuthForm />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </GoogleOAuthProvider>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;
