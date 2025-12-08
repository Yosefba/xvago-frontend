// MUI theme augmentation
import '@mui/material/styles';

declare module '@mui/material/styles' {
  interface TypeBackground {
    elevated?: string;
  }

  interface PaletteColor {
    main: string;
    light?: string;
    dark?: string;
    contrastText?: string;
  }

  interface Palette {
    deal?: PaletteColor;
  }

  interface PaletteOptions {
    deal?: PaletteColor;
  }
}
