import { createTheme } from '@mui/material/styles';

/**
 * Warm Editorial Patrika design tokens for Sangam Sathi.
 * Preserves #0B192C (primary) and #D4AF37 (secondary) for brand continuity
 * while warming paper surfaces (#FAF7F2) and adding Sindoor Rose (#B4233C)
 * and Tulsi Jade (#157F59) semantic discovery tokens.
 */
export const SANGAM_TOKENS = {
  parchment: '#FAF7F2',
  card: '#FFFFFF',
  sandBorder: '#EAE2D6',
  sandSoft: '#F3EDE2',
  inkPrimary: '#1A1625',
  inkMuted: '#5E576B',
  midnightInk: '#0B192C',
  midnightLight: '#1A365D',
  champagneGold: '#D4AF37',
  champagneSoft: '#FDF3DC',
  champagneText: '#7C5A08',
  sindoorRose: '#B4233C',
  sindoorHover: '#961B30',
  sindoorTint: '#FBE9ED',
  tulsiJade: '#0F6B4A',
  tulsiTint: '#E6F5EF',
  passStone: '#655E6F',
} as const;

export const sangamTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: SANGAM_TOKENS.midnightInk,
      light: SANGAM_TOKENS.midnightLight,
      dark: '#060F1C',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: SANGAM_TOKENS.champagneGold,
      light: '#E3C565',
      dark: '#A6831B',
      contrastText: SANGAM_TOKENS.inkPrimary,
    },
    error: {
      main: SANGAM_TOKENS.sindoorRose,
      contrastText: '#FFFFFF',
    },
    success: {
      main: SANGAM_TOKENS.tulsiJade,
      contrastText: '#FFFFFF',
    },
    background: {
      default: SANGAM_TOKENS.parchment,
      paper: SANGAM_TOKENS.card,
    },
    text: {
      primary: SANGAM_TOKENS.inkPrimary,
      secondary: SANGAM_TOKENS.inkMuted,
    },
    divider: SANGAM_TOKENS.sandBorder,
  },
  typography: {
    fontFamily:
      "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    h1: {
      fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: SANGAM_TOKENS.inkPrimary,
    },
    h2: {
      fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: SANGAM_TOKENS.inkPrimary,
    },
    h3: {
      fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 700,
      letterSpacing: '-0.015em',
      color: SANGAM_TOKENS.inkPrimary,
    },
    h4: {
      fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 700,
      letterSpacing: '-0.015em',
      color: SANGAM_TOKENS.inkPrimary,
    },
    h5: {
      fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 600,
      color: SANGAM_TOKENS.inkPrimary,
    },
    h6: {
      fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 600,
      color: SANGAM_TOKENS.inkPrimary,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: SANGAM_TOKENS.parchment,
          color: SANGAM_TOKENS.inkPrimary,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          textTransform: 'none',
          fontWeight: 600,
          minHeight: 40,
          boxShadow: 'none',
          '&:focus-visible': {
            outline: `2px solid ${SANGAM_TOKENS.midnightInk}`,
            outlineOffset: 2,
          },
        },
        sizeSmall: {
          minHeight: 30,
          padding: '4px 10px',
          fontSize: '0.78rem',
          borderRadius: 7,
        },
        containedPrimary: {
          backgroundColor: SANGAM_TOKENS.midnightInk,
          color: '#FFFFFF',
          '&:hover': {
            backgroundColor: SANGAM_TOKENS.midnightLight,
            boxShadow: 'none',
          },
        },
        containedSecondary: {
          backgroundColor: SANGAM_TOKENS.champagneGold,
          color: SANGAM_TOKENS.inkPrimary,
          '&:hover': {
            backgroundColor: '#C49B26',
            boxShadow: 'none',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          '&:focus-visible': {
            outline: `2px solid ${SANGAM_TOKENS.midnightInk}`,
            outlineOffset: 2,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(11, 25, 44, 0.05)',
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          backgroundColor: SANGAM_TOKENS.card,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          backgroundImage: 'none',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 10,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: '#FFFFFF',
          '& fieldset': {
            borderColor: SANGAM_TOKENS.sandBorder,
          },
          '&:hover fieldset': {
            borderColor: '#CBBFA9',
          },
          '&.Mui-focused fieldset': {
            borderColor: SANGAM_TOKENS.midnightInk,
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: SANGAM_TOKENS.midnightInk,
          color: '#FFFFFF',
          boxShadow: '0 2px 10px rgba(11, 25, 44, 0.12)',
          borderRadius: 0,
          width: '100%',
          left: 0,
          right: 0,
        },
      },
    },
  },
});

export const royalTheme = sangamTheme;
export default sangamTheme;
