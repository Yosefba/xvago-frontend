import React from 'react';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { chatTheme } from './theme/chatTheme';
import { ChatInterface } from './components/ChatInterface';
import { VerticalNavbar } from './components/Sidebar';

function App() {
  return (
    <ThemeProvider theme={chatTheme}>
      <CssBaseline />
      <Box display="flex">
        <VerticalNavbar />
        <Box component="main" sx={{ flexGrow: 1, marginLeft: '240px' }}>
          <ChatInterface />
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;