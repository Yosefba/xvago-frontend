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
      light: '#e0f2ff',
      dark: '#2176c9',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#7e8792',
      light: '#cdd4dd',
      dark: '#58606b',
      contrastText: '#ffffff',
    },
    // Semantic colors for alerts, notifications, and feedback
    success: {
      main: '#10b981',
      light: '#d1fae5',
      dark: '#059669',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#f59e0b',
      light: '#fef3c7',
      dark: '#d97706',
      contrastText: '#ffffff',
    },
    error: {
      main: '#ef4444',
      light: '#fee2e2',
      dark: '#dc2626',
      contrastText: '#ffffff',
    },
    info: {
      main: '#3b82f6',
      light: '#dbeafe',
      dark: '#2563eb',
      contrastText: '#ffffff',
    },
    // Travel-specific accent colors
    accent: {
      main: '#ff6b35', // warm orange for deals/urgent CTAs
      light: '#ffe5dc',
      dark: '#e85a2a',
      contrastText: '#ffffff',
    },
    deal: {
      main: '#10b981', // price drops, special offers
      light: '#d1fae5',
      dark: '#059669',
      contrastText: '#ffffff',
    },
    premium: {
      main: '#8b5cf6', // loyalty tiers, premium features
      light: '#ede9fe',
      dark: '#7c3aed',
      contrastText: '#ffffff',
    },
    // Backgrounds
    background: {
      default: '#f9fafb',
      paper: '#ffffff',
      elevated: '#fafbfc', // for cards that need subtle elevation
    },
    // Text hierarchy
    text: {
      primary: '#1a1a1a',
      secondary: '#4d4d4d',
      disabled: '#a3a3a3',
      hint: '#6b7280',
    },
    // Action states
    action: {
      active: '#3890fc',
      hover: 'rgba(56, 144, 252, 0.08)',
      hoverOpacity: 0.08,
      selected: 'rgba(56, 144, 252, 0.12)',
      selectedOpacity: 0.12,
      disabled: '#a3a3a3',
      disabledBackground: 'rgba(56, 144, 252, 0.25)',
      disabledOpacity: 0.38,
      focus: 'rgba(56, 144, 252, 0.12)',
      focusOpacity: 0.12,
      activatedOpacity: 0.12,
    },
    // Comprehensive grey scale
    grey: {
      50: '#fafbfc',
      100: '#f5f7fa',
      200: '#e5e7eb',
      300: '#d1d5db',
      400: '#9ca3af',
      500: '#6b7280',
      600: '#4b5563',
      700: '#374151',
      800: '#1f2937',
      900: '#111827',
    },
    // Dividers and borders
    divider: 'rgba(0, 0, 0, 0.12)',

    // Common colors for consistent usage
    common: {
      black: '#000000',
      white: '#ffffff',
    },

    // Mode for theme switching
    mode: 'light',
  },

  // ===== TYPOGRAPHY =====
  // Clean, modern fonts are key to a sleek look.
  // ===== TYPOGRAPHY =====
  // Clean, modern fonts are key to a sleek look.
  typography: {
    // Professional font stack with optimal rendering
    fontFamily: '"Inter", ui-sans-serif, -apple-system, system-ui, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif',

    // ===== DISPLAY HEADERS =====
    // Hero sections, landing page statements
    h1: {
      fontWeight: 700,
      fontSize: '3rem', // 48px - more practical than 56px
      lineHeight: 1.1,
      letterSpacing: '-0.025em',
      color: '#0f172a',
      '@media (min-width:600px)': {
        fontSize: '3.5rem', // 56px on larger screens
      },
      '@media (max-width:599px)': {
        fontSize: '2.25rem', // 36px on mobile
      },
    },

    // Section headers, destination names
    h2: {
      fontWeight: 700,
      fontSize: '2.25rem', // 36px
      lineHeight: 1.15,
      letterSpacing: '-0.02em',
      color: '#0f172a',
      '@media (max-width:599px)': {
        fontSize: '1.875rem', // 30px on mobile
      },
    },

    // Card titles, hotel names, flight routes
    h3: {
      fontWeight: 700,
      fontSize: '1.75rem', // 28px - perfect for prices & property names
      lineHeight: 1.2,
      letterSpacing: '-0.015em',
      color: '#1e293b',
    },

    // Subsection headers
    h4: {
      fontWeight: 600,
      fontSize: '1.375rem', // 22px
      lineHeight: 1.3,
      letterSpacing: '-0.01em',
      color: '#1e293b',
    },

    // Small headers, amenity categories
    h5: {
      fontWeight: 600,
      fontSize: '1.125rem', // 18px
      lineHeight: 1.4,
      color: '#334155',
    },

    // Tiny headers, form labels (bold)
    h6: {
      fontWeight: 600,
      fontSize: '1rem', // 16px
      lineHeight: 1.5,
      color: '#334155',
    },

    // ===== BODY TEXT =====
    // Primary content, descriptions
    body1: {
      fontSize: '1rem', // 16px
      lineHeight: 1.65,
      color: '#334155',
      letterSpacing: '0.001em',
    },

    // Secondary content, fine print
    body2: {
      fontSize: '0.875rem', // 14px
      lineHeight: 1.6,
      color: '#64748b',
      letterSpacing: '0.002em',
    },

    // ===== SUBTITLES =====
    // Supporting headlines, property descriptions preview
    subtitle1: {
      fontSize: '1.125rem', // 18px
      fontWeight: 500,
      lineHeight: 1.55,
      color: '#475569',
      letterSpacing: '0.001em',
    },

    // Smaller supporting text, card metadata
    subtitle2: {
      fontSize: '0.9375rem', // 15px
      fontWeight: 500,
      lineHeight: 1.5,
      color: '#64748b',
      letterSpacing: '0.002em',
    },

    // ===== SPECIALIZED STYLES =====
    // Buttons, CTAs
    button: {
      fontSize: '0.9375rem', // 15px
      fontWeight: 600,
      letterSpacing: '0.025em',
      textTransform: 'none',
      lineHeight: 1.5,
    },

    // Small labels, image credits, legal text
    caption: {
      fontSize: '0.75rem', // 12px
      lineHeight: 1.5,
      color: '#94a3b8',
      letterSpacing: '0.01em',
    },

    // Labels above content: "FEATURED", "BEST DEAL", categories
    overline: {
      fontSize: '0.75rem', // 12px
      fontWeight: 700,
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      lineHeight: 1.5,
      color: '#64748b',
    },

    // ===== CUSTOM VARIANTS FOR OTA =====
    // Add these as custom variants in your theme

    // For pricing display (use with Typography variant="price")
    price: {
      fontSize: '2rem', // 32px
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: '-0.02em',
      color: '#0f172a',
    },

    // Small price variant (list views, cards)
    priceSmall: {
      fontSize: '1.5rem', // 24px
      fontWeight: 700,
      lineHeight: 1.3,
      letterSpacing: '-0.015em',
      color: '#0f172a',
    },

    // Old/crossed-out prices
    priceStrike: {
      fontSize: '1.25rem', // 20px
      fontWeight: 500,
      lineHeight: 1.4,
      color: '#94a3b8',
      textDecoration: 'line-through',
    },

    // Destination names in search results
    destination: {
      fontSize: '1.5rem', // 24px
      fontWeight: 600,
      lineHeight: 1.3,
      letterSpacing: '-0.01em',
      color: '#1e293b',
    },

    // Date ranges, duration displays
    dateTime: {
      fontSize: '0.9375rem', // 15px
      fontWeight: 500,
      lineHeight: 1.5,
      color: '#475569',
      letterSpacing: '0.005em',
    },

    // Review scores, ratings
    rating: {
      fontSize: '1.125rem', // 18px
      fontWeight: 700,
      lineHeight: 1.4,
      color: '#0f172a',
    },

    // Promotional badges text
    badge: {
      fontSize: '0.75rem', // 12px
      fontWeight: 700,
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
      lineHeight: 1,
    },

    // Property/flight codes (PNR, confirmation numbers)
    code: {
      fontSize: '0.875rem', // 14px
      fontWeight: 600,
      fontFamily: '"Roboto Mono", "Courier New", monospace',
      letterSpacing: '0.05em',
      color: '#334155',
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
