import React from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Drawer,
  Toolbar,
  Typography,
} from '@mui/material';
import {
  Dashboard,
  Person,
  Share,
  Search,
  ImageSearch,
  Groups,
  Logout,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import defaultSidebarData from './data';
import TokenService from '../../token/tokenService';
import { SANGAM_TOKENS } from '../../../theme/theme';

interface SidebarProps {
  isMobile?: boolean;
  open?: boolean;
  toggleDrawer?: () => void;
  sidebarData?: typeof defaultSidebarData;
  onLogout?: () => void;
}

const DRAWER_WIDTH = 256;

const Sidebar: React.FC<SidebarProps> = ({
  isMobile = false,
  open = true,
  toggleDrawer,
  sidebarData = defaultSidebarData,
  onLogout,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogoutAction = () => {
    if (isMobile && toggleDrawer) {
      toggleDrawer();
    }
    if (onLogout) {
      onLogout();
      return;
    }
    TokenService.removeToken();
    localStorage.removeItem('promoter_token');
    window.dispatchEvent(new window.Event('storage'));
    navigate('/', { replace: true });
  };

  const handleItemClick = (text: string, path?: string) => {
    const lower = text.toLowerCase();
    if (lower === 'logout' || lower === 'sign out') {
      handleLogoutAction();
      return;
    }
    if (path) {
      navigate(path);
      if (isMobile && toggleDrawer) {
        toggleDrawer();
      }
    }
  };

  const getIconComponent = (iconName: string, props = {}) => {
    const iconComponents: Record<string, React.ComponentType<any>> = {
      Logout,
      Dashboard,
      Person,
      Share,
      Search,
      ImageSearch,
      Groups,
    };

    const IconComponent = iconComponents[iconName];
    return IconComponent ? <IconComponent {...props} /> : null;
  };

  const isPathActive = (path?: string) => {
    if (!path) return false;
    if (path === '/PromotAdmin') {
      return location.pathname === '/PromotAdmin' || location.pathname === '/PromotAdmin/';
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'permanent'}
      open={isMobile ? open : true}
      onClose={toggleDrawer}
      ModalProps={isMobile ? { keepMounted: true } : undefined}
      sx={{
        width: { xs: 0, md: DRAWER_WIDTH },
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          backgroundColor: SANGAM_TOKENS.midnightInk,
          color: '#FFFFFF',
          borderRight: '1px solid rgba(212, 175, 55, 0.25)',
        },
      }}
    >
      <Toolbar sx={{ minHeight: { xs: 58, md: 64 } }} />
      <Box
        sx={{
          px: 2,
          py: 1.5,
          borderBottom: '1px solid rgba(212, 175, 55, 0.18)',
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: SANGAM_TOKENS.champagneGold,
            fontWeight: 700,
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            fontSize: '0.68rem',
          }}
        >
          Partner Console
        </Typography>
      </Box>
      <Box
        sx={{
          overflow: 'auto',
          py: 1.5,
          pb: 'calc(16px + env(safe-area-inset-bottom, 0px))',
          flex: 1,
        }}
      >
        <List>
          {sidebarData.menuItems.map((item, index) => {
            const active = isPathActive(item.path);
            return (
              <ListItem key={index} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => handleItemClick(item.text, item.path)}
                  sx={{
                    minHeight: 46,
                    cursor: 'pointer',
                    px: 1.75,
                    mx: 1.25,
                    borderRadius: '10px',
                    backgroundColor: active ? 'rgba(212, 175, 55, 0.16)' : 'transparent',
                    borderLeft: active
                      ? `3px solid ${SANGAM_TOKENS.champagneGold}`
                      : '3px solid transparent',
                    color: active ? '#FFFFFF' : 'rgba(248, 250, 252, 0.8)',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.08)',
                      color: '#FFFFFF',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 38,
                      color: active ? SANGAM_TOKENS.champagneGold : 'rgba(255, 255, 255, 0.72)',
                    }}
                  >
                    {getIconComponent(item.icon)}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontFamily: "'Outfit', sans-serif",
                      fontSize: '0.94rem',
                      fontWeight: active ? 700 : 500,
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
