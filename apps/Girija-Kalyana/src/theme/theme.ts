import { createTheme } from '@mui/material/styles';

/**
 * Royal Burgundy Design System — Girija Kalyana
 * Primary: Deep Royal Burgundy (#722F43)
 * Secondary: Champagne Gold (#C49A55)
 * Surfaces: Warm Ivory (#FAF6F0), Pure White (#FFFFFF), Blush Beige (#E8D8D0)
 * Text: Charcoal (#292323), Muted (#77716E)
 */
export const sacredRosewoodTheme = createTheme({
  palette: {
    primary: {
      main: '#722F43',
      light: '#8C4055',
      dark: '#542030',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#C49A55',
      light: '#D6B77B',
      dark: '#9B7435',
      contrastText: '#292323',
    },
    background: {
      default: '#FAF6F0',
      paper: '#FFFFFF',
    },
    divider: '#E8D8D0',
    text: {
      primary: '#292323',
      secondary: '#77716E',
    },
    success: {
      main: '#15803D',
      contrastText: '#FFFFFF',
    },
    error: {
      main: '#B91C1C',
    },
    warning: {
      main: '#B45309',
    },
    info: {
      main: '#0369A1',
    },
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    h1: {
      fontFamily: "'Playfair Display', Georgia, serif",
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: '#292323',
    },
    h2: {
      fontFamily: "'Playfair Display', Georgia, serif",
      fontWeight: 700,
      letterSpacing: '-0.015em',
      color: '#292323',
    },
    h3: {
      fontFamily: "'Playfair Display', Georgia, serif",
      fontWeight: 700,
      letterSpacing: '-0.01em',
      color: '#722F43',
    },
    h4: {
      fontFamily: "'Playfair Display', Georgia, serif",
      fontWeight: 700,
      color: '#722F43',
    },
    h5: {
      fontFamily: "'Playfair Display', Georgia, serif",
      fontWeight: 600,
      color: '#292323',
    },
    h6: {
      fontWeight: 600,
      color: '#292323',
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
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          textTransform: 'none',
          fontWeight: 600,
          minHeight: 42,
          boxShadow: 'none',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            boxShadow: '0 4px 14px rgba(114, 47, 67, 0.18)',
          },
        },
        containedPrimary: {
          backgroundColor: '#722F43',
          color: '#FFFFFF',
          '&:hover': {
            backgroundColor: '#542030',
          },
        },
        containedSecondary: {
          backgroundColor: '#C49A55',
          color: '#292323',
          '&:hover': {
            backgroundColor: '#D6B77B',
          },
        },
        outlinedPrimary: {
          borderColor: '#722F43',
          color: '#722F43',
          '&:hover': {
            borderColor: '#542030',
            backgroundColor: 'rgba(114, 47, 67, 0.06)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(41, 35, 35, 0.05)',
          border: '1px solid #E8D8D0',
          backgroundColor: '#FFFFFF',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#722F43',
          color: '#FFFFFF',
          boxShadow: '0 2px 12px rgba(84, 32, 48, 0.14)',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 18,
          border: '1px solid rgba(196, 154, 85, 0.35)',
          boxShadow: '0 20px 50px rgba(41, 35, 35, 0.2)',
        },
      },
    },
    MuiBottomNavigation: {
      styleOverrides: {
        root: {
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid rgba(196, 154, 85, 0.35)',
        },
      },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: {
          color: '#77716E',
          minHeight: 44,
          '&.Mui-selected': {
            color: '#722F43',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          backgroundColor: '#722F43',
          height: 3,
          borderRadius: 3,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          color: '#77716E',
          minHeight: 44,
          '&.Mui-selected': {
            color: '#722F43',
          },
        },
      },
    },
    MuiPagination: {
      defaultProps: {
        siblingCount: 0,
        boundaryCount: 1,
      },
      styleOverrides: {
        root: {
          maxWidth: '100%',
        },
        ul: {
          flexWrap: 'nowrap',
          justifyContent: 'center',
          alignItems: 'center',
        },
      },
    },
    MuiPaginationItem: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 8,
          minWidth: 32,
          height: 32,
          margin: '0 2px',
          padding: '0 6px',
          '@media (max-width: 600px)': {
            minWidth: 26,
            height: 26,
            margin: '0 1px',
            padding: '0 4px',
            fontSize: '0.76rem',
          },
          '&.Mui-selected': {
            backgroundColor: '#722F43',
            color: '#FFFFFF',
            '&:hover': {
              backgroundColor: '#542030',
            },
          },
        },
        ellipsis: {
          minWidth: 18,
          '@media (max-width: 600px)': {
            minWidth: 14,
            padding: 0,
          },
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
            borderRadius: 10,
            backgroundColor: '#FFFFFF',
            '& fieldset': {
              borderColor: '#E8D8D0',
            },
            '&:hover fieldset': {
              borderColor: '#C49A55',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#722F43',
            },
          },
          '& label.Mui-focused': {
            color: '#722F43',
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
      },
    },
  },
});

export const girijaKalyanaTheme = sacredRosewoodTheme;
export default sacredRosewoodTheme;
