import { createTheme } from '@mui/material/styles';

/**
 * Sacred Rosewood Patrika design tokens for Girija Kalyana.
 * Preserves #881337 (Sacred Rosewood) and #D4AF37 / #D97706 (Temple Gold)
 * on Warm Ivory (#FFFDF9) for brand continuity and f04-gk-theme compliance.
 */
export const GIRIJA_TOKENS = {
  parchment: '#FFFDF9',
  card: '#FFFFFF',
  sandBorder: '#EAE2D6',
  sandSoft: '#F7F1E8',
  inkPrimary: '#1A1625',
  inkMuted: '#5E576B',
  midnightInk: '#881337', // Sacred Rosewood primary chrome
  midnightLight: '#9F1239',
  sacredRosewood: '#881337',
  royalMaroon: '#800000',
  antiqueGold: '#D97706',
  champagneGold: '#D4AF37',
  champagneSoft: '#FDF3DC',
  champagneText: '#7C5A08',
  sindoorRose: '#991B1B',
  sindoorHover: '#7F1D1D',
  sindoorTint: '#FBE9ED',
  tulsiJade: '#0F6B4A',
  tulsiTint: '#E6F5EF',
  passStone: '#655E6F',
} as const;

export const SANGAM_TOKENS = GIRIJA_TOKENS;

export const sacredRosewoodTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: GIRIJA_TOKENS.sacredRosewood,
      light: GIRIJA_TOKENS.midnightLight,
      dark: '#5B0000',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: GIRIJA_TOKENS.champagneGold,
      light: '#E6CA65',
      dark: GIRIJA_TOKENS.antiqueGold,
      contrastText: GIRIJA_TOKENS.inkPrimary,
    },
    error: {
      main: GIRIJA_TOKENS.sindoorRose,
      contrastText: '#FFFFFF',
    },
    success: {
      main: GIRIJA_TOKENS.tulsiJade,
      contrastText: '#FFFFFF',
    },
    warning: {
      main: GIRIJA_TOKENS.antiqueGold,
    },
    background: {
      default: GIRIJA_TOKENS.parchment,
      paper: GIRIJA_TOKENS.card,
    },
    text: {
      primary: GIRIJA_TOKENS.inkPrimary,
      secondary: GIRIJA_TOKENS.inkMuted,
    },
    divider: GIRIJA_TOKENS.sandBorder,
  },
  typography: {
    fontFamily:
      "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    h1: {
      fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: GIRIJA_TOKENS.sacredRosewood,
    },
    h2: {
      fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: GIRIJA_TOKENS.sacredRosewood,
    },
    h3: {
      fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 700,
      letterSpacing: '-0.015em',
      color: GIRIJA_TOKENS.inkPrimary,
    },
    h4: {
      fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 700,
      letterSpacing: '-0.015em',
      color: GIRIJA_TOKENS.inkPrimary,
    },
    h5: {
      fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 600,
      color: GIRIJA_TOKENS.inkPrimary,
    },
    h6: {
      fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 600,
      color: GIRIJA_TOKENS.inkPrimary,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      fontFamily: "'Inter', sans-serif",
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: GIRIJA_TOKENS.parchment,
          color: GIRIJA_TOKENS.inkPrimary,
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
            outline: `2px solid ${GIRIJA_TOKENS.sacredRosewood}`,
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
          backgroundColor: GIRIJA_TOKENS.sacredRosewood,
          color: '#FFFFFF',
          '&:hover': {
            backgroundColor: '#6E0F2C',
            boxShadow: 'none',
          },
        },
        containedSecondary: {
          backgroundColor: GIRIJA_TOKENS.champagneGold,
          color: GIRIJA_TOKENS.inkPrimary,
          '&:hover': {
            backgroundColor: '#C49B26',
            boxShadow: 'none',
          },
        },
        outlinedPrimary: {
          borderColor: GIRIJA_TOKENS.sacredRosewood,
          color: GIRIJA_TOKENS.sacredRosewood,
          '&:hover': {
            borderColor: '#6E0F2C',
            backgroundColor: 'rgba(136, 19, 55, 0.04)',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          '&:focus-visible': {
            outline: `2px solid ${GIRIJA_TOKENS.sacredRosewood}`,
            outlineOffset: 2,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(136, 19, 55, 0.05)',
          border: `1px solid ${GIRIJA_TOKENS.sandBorder}`,
          backgroundColor: GIRIJA_TOKENS.card,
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
            borderColor: GIRIJA_TOKENS.sandBorder,
          },
          '&:hover fieldset': {
            borderColor: '#CBBFA9',
          },
          '&.Mui-focused fieldset': {
            borderColor: GIRIJA_TOKENS.sacredRosewood,
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: GIRIJA_TOKENS.sacredRosewood,
          color: '#FFFFFF',
          boxShadow: '0 2px 10px rgba(136, 19, 55, 0.14)',
          borderRadius: 0,
          width: '100%',
          left: 0,
          right: 0,
        },
      },
    },
  },
});

export const girijaKalyanaTheme = sacredRosewoodTheme;
export default sacredRosewoodTheme;
