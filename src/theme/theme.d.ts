import '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Palette {
    accent: Palette['primary'];
    deal: Palette['primary'];
    premium: Palette['primary'];
  }

  interface PaletteOptions {
    accent?: PaletteOptions['primary'];
    deal?: PaletteOptions['primary'];
    premium?: PaletteOptions['primary'];
  }

  interface TypeText {
    hint: string;
  }

  interface TypeBackground {
    elevated: string;
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsColorOverrides {
    accent: true;
    deal: true;
    premium: true;
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    // Custom OTA-specific variants
    price: true;
    priceSmall: true;
    priceStrike: true;
    destination: true;
    dateTime: true;
    rating: true;
    badge: true;
    code: true;
    propertyCode: true;
  }
}

// ===== EXTEND TYPOGRAPHY OPTIONS =====
// Define the structure of custom typography variants in theme
declare module '@mui/material/styles' {
  interface TypographyVariants {
    price: React.CSSProperties;
    priceSmall: React.CSSProperties;
    priceStrike: React.CSSProperties;
    destination: React.CSSProperties;
    dateTime: React.CSSProperties;
    rating: React.CSSProperties;
    badge: React.CSSProperties;
    code: React.CSSProperties;
    propertyCode: React.CSSProperties;
    label: React.CSSProperties;
  }

  // Allow configuration using `createTheme`
  interface TypographyVariantsOptions {
    price?: React.CSSProperties;
    priceSmall?: React.CSSProperties;
    priceStrike?: React.CSSProperties;
    destination?: React.CSSProperties;
    dateTime?: React.CSSProperties;
    rating?: React.CSSProperties;
    badge?: React.CSSProperties;
    code?: React.CSSProperties;
    propertyCode?: React.CSSProperties;
    label?: React.CSSProperties;
  }
}
