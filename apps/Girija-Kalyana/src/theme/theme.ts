import { createTheme } from '@mui/material/styles';

export const sacredRosewoodTheme = createTheme({
  palette: {
    primary: {
      main: '#800000', // Navbar Sacred Maroon
      light: '#991b1b',
      dark: '#660000',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#D4AF37', // Royal Gold
      light: '#e5c558',
      dark: '#b38f1d',
      contrastText: '#1E1B18',
    },
    background: {
      default: '#FAF6F0', // Warm Silk Ivory
      paper: '#ffffff',
    },
    text: {
      primary: '#1E1B18',
      secondary: '#5C4D4D',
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
      color: '#660000',
    },
    h2: {
      fontWeight: 700,
      letterSpacing: '-0.01em',
      color: '#660000',
    },
    h3: {
      fontWeight: 600,
      color: '#660000',
    },
    h4: {
      fontWeight: 600,
      color: '#660000',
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
    borderRadius: 6,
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
          color: '#1E1B18',
          '&:hover': {
            backgroundColor: '#b38f1d',
          },
        },
        outlinedPrimary: {
          borderColor: '#800000',
          color: '#800000',
          '&:hover': {
            borderColor: '#660000',
            backgroundColor: 'rgba(128, 0, 0, 0.05)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          boxShadow: '0 2px 10px rgba(128, 0, 0, 0.06)',
          border: '1px solid rgba(128, 0, 0, 0.14)',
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
          borderTop: '1px solid rgba(212, 175, 55, 0.3)',
        },
      },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: {
          color: '#5C4D4D',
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
            borderRadius: 6,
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
