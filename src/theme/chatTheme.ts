import { alpha, createTheme } from '@mui/material/styles';
import { Theme } from '@mui/system';

export const theme = createTheme({
  // ===== COLOR PALETTE =====
  shape: {
    borderRadius: 4,
  },
  //@ts-ignore
  shadows: [
    'none',
    '0 1px 2px rgba(0, 0, 0, 0.04)',
    '0 2px 4px rgba(0, 0, 0, 0.06)',
    '0 2px 8px rgba(0, 0, 0, 0.08)',
    '0 4px 12px rgba(0, 0, 0, 0.08)',
    '0 6px 16px rgba(0, 0, 0, 0.10)',
    '0 8px 24px rgba(0, 0, 0, 0.10)',
    '0 12px 32px rgba(0, 0, 0, 0.12)',
    '0 16px 48px rgba(0, 0, 0, 0.12)',
    '0 24px 64px rgba(0, 0, 0, 0.14)',
    ...Array(15).fill('0 24px 64px rgba(0, 0, 0, 0.14)'),
  ],
  palette: {
    primary: {
      main: '#3890fc', // brand blue
      light: '#e0f2ff', // soft tint for hover / selected
      dark: '#2176c9', // pressed / strong CTA
      contrastText: '#ffffff', // white text on primary
    },
    secondary: {
      main: '#7e8792', // muted slate gray
      light: '#cdd4dd',
      dark: '#58606b',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f5f7fa', // page background
      paper: '#ffffff', // cards, dialogs, sheets
    },
    text: {
      primary: '#333333',
      secondary: '#666666',
      disabled: '#9e9e9e',
    },
    // Optional extra shades for subtle UI states
    action: {
      hover: alpha('#3890fc', 0.08), // tiny hover overlay
      selected: alpha('#3890fc', 0.12),
      disabledBackground: alpha('#3890fc', 0.04),
      disabled: '#9e9e9e',
    },
    grey: {
      100: '#f5f7fa',
      200: '#e0e0e0',
      300: '#c2c2c2',
      400: '#a3a3a3',
      500: '#858585',
    },
  },

  // ===== TYPOGRAPHY =====
  // Clean, modern fonts are key to a sleek look.
  typography: {
    fontFamily:
      'ui-sans-serif, -apple-system, system-ui, Segoe UI, Helvetica, Apple Color Emoji, Arial, sans-serif, Segoe UI Emoji, Segoe UI Symbol',
    h1: {
      fontWeight: 700,
      fontSize: '3.5rem',
      lineHeight: 1.1,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontWeight: 600,
      fontSize: '2.5rem',
      lineHeight: 1.2,
    },
    h3: {
      fontWeight: 600,
      fontSize: '2rem',
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem',
    },
    h5: {
      fontWeight: 500,
      fontSize: '1.25rem',
    },
    h6: {
      fontWeight: 500,
      fontSize: '1rem',
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
      color: '#1e293b',
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
      color: 'oklch(0.45 0.01 262.67)',
      lineHeightStep: '1.25rem',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      letterSpacing: '0.02em',
    },
  },

  // ===== COMPONENT DEFAULTS =====
  // This is where the "advanced" and "sleek" feel really comes to life.
  components: {
    MuiCssBaseline: {
      styleOverrides: theme => ({
        '.scrollable::-webkit-scrollbar': {
          width: '8px',
          height: '8px',
          transition: 'background-color 0.2s ease-out, scrollbar-color 0.2s ease-out',
          [theme.breakpoints.only('xs')]: {
            width: 0,
          },
        },

        '.scrollable::-webkit-scrollbar-thumb': {
          backgroundColor: theme.palette.grey[200],
          transition: 'background-color 0.2s ease-out, scrollbar-color 0.2s ease-out',
          borderRadius: 4,
        },

        '.scrollable.hidden-bar::-webkit-scrollbar-thumb': {
          backgroundColor: 'transparent',
          transition: 'background-color 0.2s ease-out, scrollbar-color 0.2s ease-out',
          borderRadius: 4,
        },

        '.scrollable:hover::-webkit-scrollbar-thumb, \
                 .scrollable:active::-webkit-scrollbar-thumb, \
                 .scrollable::-webkit-scrollbar-thumb:hover': {
          backgroundColor: theme.palette.grey[200], // any colour you like
          transition: 'background-color 0.2s ease-out, scrollbar-color 0.2s ease-out',
        },

        /* -------------------------------------------------
         * 4️⃣ Optional: give the track a faint background
         *    while the container is hovered – helps the
         *    thumb stand out.
         * ------------------------------------------------- */
        '.scrollable:hover::-webkit-scrollbar-thumb:hover': {
          backgroundColor: theme.palette.grey[300],
          transition: 'background-color 0.2s ease-out, scrollbar-color 0.2s ease-out',
          borderRadius: 4,
        },

        '.scrollable:hover, .scrollable:active': {
          // visible colours on hover/active
          transition: 'background-color 0.2s ease-out, scrollbar-color 0.2s ease-out',
          scrollbarColor: `${theme.palette.grey[200]}`,
        },
      }),
    },
    MuiButtonBase: {
      defaultProps: {
        disableRipple: true, // Disable ripple for a cleaner look
      },
    },
    // BUTTONS
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12, // Slightly rounded corners for a modern feel
          padding: '10px 16px',
        },
        containedPrimary: {
          boxShadow: 'none', // Remove default shadow for a flatter, sleeker design
          '&:hover': {
            boxShadow: '0 4px 12px rgba(56, 144, 252, 0.3)', // Subtle glow on hover
            backgroundColor: '#6ab0ff', // primary.light
          },
        },
        outlinedPrimary: {
          borderWidth: 2,
          '&:hover': {
            borderWidth: 2,
            backgroundColor: 'rgba(56, 144, 252, 0.04)',
          },
        },
        textPrimary: {
          '&:hover': {
            backgroundColor: 'rgba(56, 144, 252, 0.04)',
          },
        },
      },
    },
    // CARDS
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 8, // Generously rounded corners for cards
          border: `1px solid oklch(0 0.005 262.67/0.08)`,
        },
      },
      variants: [
        {
          props: { variant: 'elevation' },
          style: {
            boxShadow: `0px 1px 5px -4px rgba(0,0,0,.5),0px 4px 8px 0px rgba(0,0,0,.05)`,
          },
        },
      ],
    },
    MuiGrid: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    // TEXT FIELDS
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#3890fc', // primary.main on hover
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#3890fc',
            borderWidth: 2,
          },
        },
      },
    },
    // APP BAR
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: 'white', // Clean white nav bar
          color: '#2d3748', // text.primary
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)', // Very subtle shadow
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 12px rgba(0,0,0,0.03)',
          transition: 'box-shadow 0.3s ease',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: ({ theme }) => ({
          border: `1px solid ${theme.palette.divider}`,
          padding: theme.spacing(0.5),
          boxShadow: theme.shadows[5],
        }),
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 8,
          padding: '10px 8px',
        }),
      },
    },
    MuiList: {
      styleOverrides: {
        root: {
          padding: 0,
        },
      },
    },
    // DIVIDERS
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: '#e5e7eb', // palette.grey[200]
        },
      },
    },
    // ICONS
    MuiSvgIcon: {
      styleOverrides: {
        root: {
          color: '#9ca8b3', // secondary.main
        },
      },
    },
  },
});
