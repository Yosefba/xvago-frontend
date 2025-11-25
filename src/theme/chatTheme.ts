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
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',

    // ===== DISPLAY HEADERS =====
    // Hero sections, main landing statements
    h1: {
      fontWeight: 800, // Extra Bold - for strong visual impact
      fontSize: '3rem', // 48px
      lineHeight: 1.15, // Tight for display impact
      letterSpacing: '-0.02em',
      color: '#484848', // Airbnb primary text (warmer than pure black)
      '@media (min-width:1280px)': {
        fontSize: '4rem', // 64px on desktop
      },
      '@media (min-width:960px) and (max-width:1279px)': {
        fontSize: '3.5rem', // 56px on tablet
      },
      '@media (max-width:599px)': {
        fontSize: '2.5rem', // 40px on mobile
        letterSpacing: '-0.015em',
      },
    },

    // Section headers, destination names, property titles
    h2: {
      fontWeight: 700, // Bold
      fontSize: '2rem', // 32px
      lineHeight: 1.2,
      letterSpacing: '-0.015em',
      color: '#484848',
      '@media (min-width:960px)': {
        fontSize: '2.5rem', // 40px on larger screens
      },
      '@media (max-width:599px)': {
        fontSize: '1.75rem', // 28px on mobile
      },
    },

    // Card headers, subsection titles
    h3: {
      fontWeight: 600, // Semi-bold - Airbnb's preferred UI weight
      fontSize: '1.5rem', // 24px
      lineHeight: 1.25,
      letterSpacing: '-0.01em',
      color: '#484848',
      '@media (max-width:599px)': {
        fontSize: '1.375rem', // 22px on mobile
      },
    },

    // Component headers, form section titles
    h4: {
      fontWeight: 600,
      fontSize: '1.25rem', // 20px
      lineHeight: 1.3,
      letterSpacing: '-0.005em',
      color: '#484848',
    },

    // Small headers, list item titles
    h5: {
      fontWeight: 600,
      fontSize: '1.125rem', // 18px
      lineHeight: 1.35,
      letterSpacing: '0',
      color: '#484848',
    },

    // Tiny headers, emphasized labels
    h6: {
      fontWeight: 600,
      fontSize: '1rem', // 16px
      lineHeight: 1.4,
      letterSpacing: '0',
      color: '#484848',
    },

    // ===== BODY TEXT =====
    // Primary content, descriptions - optimized Book weight
    body1: {
      fontSize: '1rem', // 16px (standard UI size)
      lineHeight: 1.5, // Balanced readability
      color: '#484848',
      letterSpacing: '0',
      fontWeight: 400, // Book weight - carefully balanced
    },

    // Secondary content, metadata, helper text
    body2: {
      fontSize: '0.875rem', // 14px
      lineHeight: 1.43,
      color: '#767676', // Airbnb's secondary grey
      letterSpacing: '0',
      fontWeight: 400,
    },

    // ===== SUBTITLES =====
    // Supporting headlines, intro paragraphs
    subtitle1: {
      fontSize: '1.125rem', // 18px
      fontWeight: 400,
      lineHeight: 1.5,
      color: '#484848',
      letterSpacing: '0',
    },

    // Card descriptions, list metadata
    subtitle2: {
      fontSize: '0.875rem', // 14px
      fontWeight: 500, // Medium for subtle emphasis
      lineHeight: 1.43,
      color: '#767676',
      letterSpacing: '0',
    },

    // ===== SPECIALIZED STYLES =====
    // Buttons, CTAs - Airbnb uses Book weight for buttons
    button: {
      fontSize: '0.875rem', // 14px
      fontWeight: 600, // Semi-bold for emphasis
      letterSpacing: '0.02em', // Slight spacing for clarity
      textTransform: 'none', // Airbnb never uses all-caps
      lineHeight: 1.5,
    },

    // Fine print, image credits, legal text
    caption: {
      fontSize: '0.75rem', // 12px
      lineHeight: 1.5,
      color: '#767676',
      letterSpacing: '0',
      fontWeight: 400,
    },

    // Category labels, tags, badges
    overline: {
      fontSize: '0.625rem', // 10px (small but legible)
      fontWeight: 700, // Bold for small sizes
      letterSpacing: '0.1em', // Wide spacing for readability
      textTransform: 'uppercase',
      lineHeight: 1.6,
      color: '#767676',
    },

    // Large pricing display (detail pages)
    price: {
      fontSize: '1.75rem', // 28px
      fontWeight: 600,
      lineHeight: 1.2,
      letterSpacing: '-0.01em',
      color: '#484848',
    },

    // Small price variant (cards, list views)
    priceSmall: {
      fontSize: '1.25rem', // 20px
      fontWeight: 600,
      lineHeight: 1.3,
      letterSpacing: '-0.005em',
      color: '#484848',
    },

    // Crossed-out/original prices
    priceStrike: {
      fontSize: '1rem', // 16px
      fontWeight: 400,
      lineHeight: 1.4,
      color: '#b0b0b0', // Light grey for deemphasized content
      textDecoration: 'line-through',
    },

    // Featured destination names
    destination: {
      fontSize: '1.5rem', // 24px
      fontWeight: 600,
      lineHeight: 1.25,
      letterSpacing: '-0.008em',
      color: '#484848',
    },

    // Date ranges, check-in/out times
    dateTime: {
      fontSize: '0.875rem', // 14px
      fontWeight: 400,
      lineHeight: 1.43,
      color: '#484848',
      letterSpacing: '0',
    },

    // Review scores, star ratings
    rating: {
      fontSize: '0.875rem', // 14px
      fontWeight: 600,
      lineHeight: 1.43,
      color: '#484848',
    },

    // Promotional badges, status labels
    badge: {
      fontSize: '0.625rem', // 10px
      fontWeight: 700,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      lineHeight: 1.2,
    },

    // Confirmation codes, property IDs
    propertyCode: {
      fontSize: '0.8125rem', // 13px
      fontWeight: 500,
      fontFamily: '"SF Mono", "Monaco", "Roboto Mono", monospace',
      letterSpacing: '0.02em',
      color: '#484848',
    },

    // Form labels with subtle emphasis
    label: {
      fontSize: '0.75rem', // 12px
      fontWeight: 600,
      letterSpacing: '0.02em',
      lineHeight: 1.5,
      color: '#484848',
      textTransform: 'uppercase',
    },
  },

  // ===== COMPONENT DEFAULTS =====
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
        root: ({ theme }) => ({
          borderRadius: 12,
          backgroundColor: theme.palette.background.paper,
          transition: 'all 0.2s ease-in-out',
          // Start with a transparent shadow for smooth transition
          boxShadow: '0 0 0 0 rgba(0, 0, 0, 0)',
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.main,
          },
          '&:hover fieldset': {
            transition: 'border-color 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            borderColor: '#d4d4d8',
          },
          '&.Mui-focused': {
            borderColor: theme.palette.primary.main,
            borderWidth: 2,
          },
          '&.Mui-disabled': {
            backgroundColor: theme.palette.grey[50],
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: theme.palette.grey[200],
            },
          },
        }),
        notchedOutline: ({ theme }) => ({
          borderColor: theme.palette.grey[400],
          transition: 'border-color 0.2s ease-in-out, border-width 0.2s ease-in-out',
        }),
        input: ({ theme }) => ({
          padding: '14px 8px',
          fontSize: '0.9375rem',
          color: theme.palette.text.primary,
          '&::placeholder': {
            color: theme.palette.text.secondary,
            opacity: 0.7,
          },
        }),
      },
    },
    MuiFilledInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: '12px 12px 0 0',
          backgroundColor: theme.palette.grey[100],
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            backgroundColor: theme.palette.grey[200],
          },
          '&.Mui-focused': {
            backgroundColor: theme.palette.grey[100],
            boxShadow: theme.shadows[2],
          },
          '&:before': {
            borderBottom: `1px solid ${theme.palette.grey[300]}`,
          },
          '&:after': {
            borderBottom: `2px solid ${theme.palette.primary.main}`,
          },
          '&.Mui-disabled': {
            backgroundColor: theme.palette.grey[50],
          },
        }),
        input: ({ theme }) => ({
          padding: '24px 16px 8px 16px',
          fontSize: '0.9375rem',
          color: theme.palette.text.primary,
        }),
      },
    },
    MuiInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          fontSize: '0.9375rem',
          transition: 'all 0.2s ease-in-out',
          '&:before': {
            borderBottom: `1px solid ${theme.palette.grey[300]}`,
          },
          '&:hover:not(.Mui-disabled):before': {
            borderBottom: `2px solid ${theme.palette.grey[400]}`,
          },
          '&:after': {
            borderBottom: `2px solid ${theme.palette.primary.main}`,
          },
          '&.Mui-focused': {
            boxShadow: `0 2px 0 0 rgba(56, 144, 252, 0.1)`,
          },
        }),
        input: ({ theme }) => ({
          padding: '8px 0 8px 0',
          color: theme.palette.text.primary,
        }),
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.text.secondary,
          fontSize: '0.9375rem',
          '&.Mui-focused': {
            color: theme.palette.primary.main,
          },
        }),
        outlined: {
          transform: 'translate(16px, 16px) scale(1)',
          '&.MuiInputLabel-shrink': {
            transform: 'translate(14px, -9px) scale(0.75)',
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        outlined: {
          borderRadius: 12,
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
