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
      main: '#405de6',
      light: '#7c8aed',
      dark: '#2e42a5',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#833ab4',
      light: '#a863d4',
      dark: '#5e2a84',
      contrastText: '#ffffff',
    },
    success: {
      main: '#10b981',
      light: '#6ee7b7',
      dark: '#059669',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#f59e0b',
      light: '#fbbf24',
      dark: '#d97706',
      contrastText: '#000000',
    },
    error: {
      main: '#e1306c',
      light: '#f687b3',
      dark: '#c13584',
      contrastText: '#ffffff',
    },
    info: {
      main: '#5851db',
      light: '#8b85f1',
      dark: '#405de6',
      contrastText: '#ffffff',
    },
    accent: {
      main: '#f56040',
      light: '#ff8a65',
      dark: '#e53935',
      contrastText: '#ffffff',
    },
    deal: {
      main: '#10b981',
      light: '#6ee7b7',
      dark: '#059669',
      contrastText: '#ffffff',
    },
    premium: {
      main: '#833ab4',
      light: '#a863d4',
      dark: '#5e2a84',
      contrastText: '#ffffff',
    },
    background: {
      default: '#fafafa',
      paper: '#ffffff',
      elevated: '#f5f5f5',
    },
    text: {
      primary: '#262626',
      secondary: '#616161',
      disabled: '#c7c7c7',
      hint: '#8e8e8e',
    },
    action: {
      active: '#405de6',
      hover: 'rgba(64, 93, 230, 0.08)',
      hoverOpacity: 0.08,
      selected: 'rgba(64, 93, 230, 0.12)',
      selectedOpacity: 0.12,
      disabled: '#c7c7c7',
      disabledBackground: 'rgba(64, 93, 230, 0.12)',
      disabledOpacity: 0.38,
      focus: 'rgba(64, 93, 230, 0.12)',
      focusOpacity: 0.12,
      activatedOpacity: 0.12,
    },
    grey: {
      '50': '#fafafa',
      '100': '#f5f5f5',
      '200': '#eeeeee',
      '300': '#e0e0e0',
      '400': '#bdbdbd',
      '500': '#9e9e9e',
      '600': '#757575',
      '700': '#616161',
      '800': '#424242',
      '900': '#262626',
    },
    divider: 'rgba(0, 0, 0, 0.12)',
    common: {
      black: '#000000',
      white: '#ffffff',
    },
    mode: 'light',
  },

  // ===== TYPOGRAPHY =====
  // Instagram's modern, clean aesthetic with system fonts
  typography: {
    // Instagram-style font stack (they use system fonts for performance)
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',

    // ===== DISPLAY HEADERS =====
    // Hero sections, landing page statements
    h1: {
      fontWeight: 600, // Instagram uses semi-bold, not super heavy
      fontSize: '3rem', // 48px
      lineHeight: 1.2,
      letterSpacing: '-0.02em',
      color: '#262626', // Instagram's primary text
      '@media (min-width:600px)': {
        fontSize: '3.5rem', // 56px on larger screens
      },
      '@media (max-width:599px)': {
        fontSize: '2.25rem', // 36px on mobile
      },
    },

    // Section headers, destination names
    h2: {
      fontWeight: 600,
      fontSize: '2.25rem', // 36px
      lineHeight: 1.25,
      letterSpacing: '-0.015em',
      color: '#262626',
      '@media (max-width:599px)': {
        fontSize: '1.875rem', // 30px on mobile
      },
    },

    // Card titles, hotel names, flight routes
    h3: {
      fontWeight: 600,
      fontSize: '1.75rem', // 28px
      lineHeight: 1.3,
      letterSpacing: '-0.01em',
      color: '#262626',
    },

    // Subsection headers
    h4: {
      fontWeight: 600,
      fontSize: '1.375rem', // 22px
      lineHeight: 1.35,
      letterSpacing: '-0.005em',
      color: '#262626',
    },

    // Small headers, amenity categories
    h5: {
      fontWeight: 600,
      fontSize: '1.125rem', // 18px
      lineHeight: 1.4,
      color: '#262626',
    },

    // Tiny headers, form labels (bold)
    h6: {
      fontWeight: 600,
      fontSize: '1rem', // 16px
      lineHeight: 1.5,
      color: '#262626',
    },

    // ===== BODY TEXT =====
    // Primary content, descriptions
    body1: {
      fontSize: '1rem', // 16px (Instagram's standard)
      lineHeight: 1.5, // Instagram uses tighter line-height
      color: '#262626',
      letterSpacing: '0',
      fontWeight: 400,
    },

    // Secondary content, fine print
    body2: {
      fontSize: '0.875rem', // 14px
      lineHeight: 1.43,
      color: '#8e8e8e', // Instagram's grey text
      letterSpacing: '0',
      fontWeight: 400,
    },

    // ===== SUBTITLES =====
    // Supporting headlines, property descriptions preview
    subtitle1: {
      fontSize: '1.125rem', // 18px
      fontWeight: 400, // Instagram uses regular weight for subtitles
      lineHeight: 1.5,
      color: '#8e8e8e',
      letterSpacing: '0',
    },

    // Smaller supporting text, card metadata
    subtitle2: {
      fontSize: '0.9375rem', // 15px
      fontWeight: 400,
      lineHeight: 1.47,
      color: '#8e8e8e',
      letterSpacing: '0',
    },

    // ===== SPECIALIZED STYLES =====
    // Buttons, CTAs
    button: {
      fontSize: '0.875rem', // 14px (Instagram button size)
      fontWeight: 600, // Semi-bold for emphasis
      letterSpacing: '0',
      textTransform: 'none', // Instagram never uses uppercase buttons
      lineHeight: 1.5,
    },

    // Small labels, image credits, legal text
    caption: {
      fontSize: '0.75rem', // 12px
      lineHeight: 1.5,
      color: '#8e8e8e',
      letterSpacing: '0',
      fontWeight: 400,
    },

    // Labels above content: "FEATURED", "BEST DEAL", categories
    overline: {
      fontSize: '0.6875rem', // 11px (Instagram uses smaller overlines)
      fontWeight: 600,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      lineHeight: 1.45,
      color: '#8e8e8e',
    },

    // ===== CUSTOM VARIANTS FOR OTA =====
    // Add these as custom variants in your theme

    // For pricing display (use with Typography variant="price")
    price: {
      fontSize: '2rem', // 32px
      fontWeight: 600,
      lineHeight: 1.25,
      letterSpacing: '-0.015em',
      color: '#262626',
    },

    // Small price variant (list views, cards)
    priceSmall: {
      fontSize: '1.5rem', // 24px
      fontWeight: 600,
      lineHeight: 1.3,
      letterSpacing: '-0.01em',
      color: '#262626',
    },

    // Old/crossed-out prices
    priceStrike: {
      fontSize: '1.25rem', // 20px
      fontWeight: 400,
      lineHeight: 1.4,
      color: '#c7c7c7', // Instagram's disabled grey
      textDecoration: 'line-through',
    },

    // Destination names in search results
    destination: {
      fontSize: '1.5rem', // 24px
      fontWeight: 600,
      lineHeight: 1.3,
      letterSpacing: '-0.008em',
      color: '#262626',
    },

    // Date ranges, duration displays
    dateTime: {
      fontSize: '0.9375rem', // 15px
      fontWeight: 400,
      lineHeight: 1.47,
      color: '#8e8e8e',
      letterSpacing: '0',
    },

    // Review scores, ratings
    rating: {
      fontSize: '1.125rem', // 18px
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#262626',
    },

    // Promotional badges text
    badge: {
      fontSize: '0.6875rem', // 11px (Instagram badge size)
      fontWeight: 600,
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
      lineHeight: 1,
    },

    // Property/flight codes (PNR, confirmation numbers)
    code: {
      fontSize: '0.8125rem', // 13px
      fontWeight: 500,
      fontFamily: '"SF Mono", "Monaco", "Inconsolata", "Roboto Mono", "Courier New", monospace',
      letterSpacing: '0.02em',
      color: '#262626',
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
          borderWidth: 1,
          backgroundColor: '#ffffff',
          '&:hover': {
            borderWidth: 1,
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
