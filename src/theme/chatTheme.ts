import { alpha, createTheme } from '@mui/material/styles';

const hotelTheme = createTheme({
    // ===== COLOR PALETTE =====
    shape: {
        borderRadius: 8,
    },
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
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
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
            color: '#64748b',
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
        // BUTTONS
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 12, // Slightly rounded corners for a modern feel
                    padding: '10px 24px',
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
                    borderRadius: 12, // Generously rounded corners for cards
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)', // Very soft, subtle shadow
                    border: '1px solid',
                    borderColor: '#e5e7eb', // palette.grey[200]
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

export default hotelTheme;
