import React from "react";
import { ThemeProvider, CssBaseline, Box } from "@mui/material";
import { chatTheme } from "./theme/chatTheme";
import { ChatInterface } from "./components/ChatInterface/ChatInterface";
import { GoogleOAuthProvider } from "@react-oauth/google";
import AuthForm from "./components/AuthForm/AuthForm";
import { AuthProvider, useAuth } from "./auth/authContext";
import { SnackbarProvider } from "notistack";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { CookiesProvider } from "react-cookie";
import { ChatProvider } from "./context/ChatContext";
import { ChatView } from "./components/ChatView";
import { ChatList } from "./components/ChatList";
import ChatPage from "./pages/ChatPage";

const RequireAuth = ({ children }: { children: JSX.Element }) => {
  const { user, loading } = useAuth();

  if (loading) {
    // You can render a skeleton or spinner here
    return <div>Loading…</div>;
  }

  console.log(user);
  return user ? children : <Navigate to="/login" replace />;
};

const ChatLayout = () => (
  <Box>
    {/* Left pane – list of chats */}
    <Box sx={{ width: { xs: "100%", sm: 320 }, flexShrink: 0 }}>
      <ChatList />
    </Box>

    {/* Right pane – chat view (only visible on larger screens) */}
    <Box sx={{ flex: 1, display: { xs: "none", sm: "flex" } }}>
      <ChatView />
    </Box>
  </Box>
);

function App() {
  return (
    <ThemeProvider theme={chatTheme}>
      <SnackbarProvider>
        <CookiesProvider>
          <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
            <BrowserRouter>
              <AuthProvider>
                <ChatProvider>
                  <CssBaseline />
                  <Routes>
                    <Route path="/chats/:chatId?" element={<ChatInterface />} />
                    <Route path="/test" element={<ChatPage />} />
                    <Route path="/" element={<ChatLayout />} />
                    <Route path="/login" element={<AuthForm />} />
                  </Routes>
                </ChatProvider>
              </AuthProvider>
            </BrowserRouter>
          </GoogleOAuthProvider>
        </CookiesProvider>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;
