import React from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { chatTheme } from './theme/chatTheme';
import { ChatInterface } from './components/ChatInterface';

function App() {
  return (
    <ThemeProvider theme={chatTheme}>
      <CssBaseline />
        <ChatInterface />
    </ThemeProvider>
  );
}

export default App;