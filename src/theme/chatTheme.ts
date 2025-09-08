import { createTheme, ThemeOptions } from '@mui/material/styles';

const hotelBookingTheme: ThemeOptions = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#4a6fa5', // Muted blue - evokes trust and calm
      light: '#7b96c9',
      dark: '#334e73',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#8c7b6b', // Muted taupe - earthy and sophisticated
      light: '#bfae9e',
      dark: '#5f5549',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f8f7f5', // Very light warm gray - soft and inviting
      paper: '#ffffff',
    },
    text: {
      primary: '#333333', // Dark gray instead of pure black
      secondary: '#666666',
      disabled: '#aaaaaa',
    },
    divider: '#e0dedb', // Soft divider color
    error: {
      main: '#c45a5a', // Muted red for errors
      light: '#d98a8a',
      dark: '#8a3f3f',
    },
    warning: {
      main: '#d4a055', // Muted gold for warnings
      light: '#e8c285',
      dark: '#95703b',
    },
    info: {
      main: '#5a8c9c', // Muted teal for info
      light: '#8ab9c9',
      dark: '#3f626d',
    },
    success: {
      main: '#6b9c7d', // Muted green for success
      light: '#9bc9ad',
      dark: '#4a6d57',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 600,
      fontSize: '2.5rem',
      lineHeight: 1.2,
    },
    h2: {
      fontWeight: 600,
      fontSize: '2rem',
      lineHeight: 1.3,
    },
    h3: {
      fontWeight: 500,
      fontSize: '1.75rem',
      lineHeight: 1.3,
    },
    h4: {
      fontWeight: 500,
      fontSize: '1.5rem',
      lineHeight: 1.4,
    },
    h5: {
      fontWeight: 500,
      fontSize: '1.25rem',
      lineHeight: 1.4,
    },
    h6: {
      fontWeight: 500,
      fontSize: '1.125rem',
      lineHeight: 1.5,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.6,
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 24px',
          fontWeight: 500,
        },
        containedPrimary: {
          backgroundColor: '#4a6fa5',
          '&:hover': {
            backgroundColor: '#334e73',
          },
        },
        outlined: {
          borderColor: '#e0dedb',
          '&:hover': {
            borderColor: '#4a6fa5',
            backgroundColor: 'rgba(74, 111, 165, 0.04)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.05)',
          transition: 'box-shadow 0.3s ease-in-out',

        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            '& fieldset': {
              borderColor: '#e0dedb',
            },
            '&:hover fieldset': {
              borderColor: '#4a6fa5',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#4a6fa5',
              borderWidth: 2,
            },
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
          backgroundColor: '#ffffff',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#ffffff',
          borderRight: '1px solid #e0dedb',
        },
      },
    },
  },
  shape: {
    borderRadius: 8,
  },
});

export default hotelBookingTheme;