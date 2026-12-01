import { createTheme } from '@mui/material/styles';

export const sacredRosewoodTheme = createTheme({
  palette: {
    primary: {
      main: '#800000', // Royal Maroon
      light: '#991B1B',
      dark: '#5B0000',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#D4AF37', // Temple Gold
      light: '#E6CA65',
      dark: '#A68519',
      contrastText: '#1f2937',
    },
    background: {
      default: '#FFFDF9', // Warm ivory tint
      paper: '#ffffff',
    },
    text: {
      primary: '#1f2937',
      secondary: '#4b5563',
    },
    success: {
      main: '#16a34a',
      contrastText: '#ffffff',
    },
    error: {
      main: '#dc2626',
    },
    warning: {
      main: '#d97706',
    },
    info: {
      main: '#0284c7',
    },
  },
  typography: {
    fontFamily: "'Outfit', 'Noto Serif', sans-serif",
    h1: {
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: '#800000',
    },
    h2: {
      fontWeight: 700,
      letterSpacing: '-0.01em',
      color: '#800000',
    },
    h3: {
      fontWeight: 600,
      color: '#800000',
    },
    h4: {
      fontWeight: 600,
      color: '#800000',
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          textTransform: 'none',
          fontWeight: 600,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        containedPrimary: {
          backgroundColor: '#800000',
          color: '#ffffff',
          '&:hover': {
            backgroundColor: '#660000',
          },
        },
        containedSecondary: {
          backgroundColor: '#D4AF37',
          color: '#1f2937',
          '&:hover': {
            backgroundColor: '#bfa02e',
          },
        },
        outlinedPrimary: {
          borderColor: '#800000',
          color: '#800000',
          '&:hover': {
            borderColor: '#660000',
            backgroundColor: 'rgba(128, 0, 0, 0.04)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
          border: '1px solid #e2e8f0',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#800000',
          color: '#ffffff',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiBottomNavigation: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
        },
      },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: {
          color: '#6b7280',
          '&.Mui-selected': {
            color: '#800000',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 600,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
      },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            '&.Mui-focused fieldset': {
              borderColor: '#800000',
            },
          },
        },
      },
    },
  },
});

export const girijaKalyanaTheme = sacredRosewoodTheme;
export default sacredRosewoodTheme;
