import React, { useState } from "react";
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  ListItemIcon,
  Avatar,
  Chip,
  Divider,
  IconButton,
  useTheme,
  useMediaQuery,
  Menu,
  MenuItem,
  Paper,
  BottomNavigation,
  BottomNavigationAction,
} from "@mui/material";
import {
  Logout,
  Menu as MenuIcon,
  Person,
  ArrowDropDown as ArrowDropDownIcon,
  Dashboard as DashboardIcon,
  Share as ShareIcon,
  Groups as GroupsIcon,
  ImageSearch as ImageSearchIcon,
} from "@mui/icons-material";
import sidebarData from "./sidebar/data";
import Sidebar from "./sidebar/Sidebar";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import TokenService from "../token/tokenService";
import { SANGAM_TOKENS } from "../../theme/theme";

const MOBILE_NAV_ITEMS = [
  { label: "Overview", path: "/PromotAdmin", icon: <DashboardIcon /> },
  { label: "Refer", path: "/PromotAdmin/refer", icon: <ShareIcon /> },
  { label: "Referrals", path: "/PromotAdmin/my-referrals", icon: <GroupsIcon /> },
  { label: "Verify", path: "/PromotAdmin/image-verification", icon: <ImageSearchIcon /> },
];

const PromotersDashboard: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);
  const navigate = useNavigate();
  const location = useLocation();

  const decodedToken = TokenService.decodeToken();
  const displayName =
    decodedToken?.first_name || decodedToken?.promoter_name || decodedToken?.username || "Partner";
  const initial = displayName.charAt(0).toUpperCase();

  const toggleDrawer = () => setMobileOpen((prev) => !prev);
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleConfirmLogout = () => {
    TokenService.removeToken();
    localStorage.removeItem("promoter_token");
    window.dispatchEvent(new Event("storage"));
    navigate("/", { replace: true });
  };

  const activeBottomTab = (() => {
    const p = location.pathname;
    if (p.startsWith("/PromotAdmin/refer")) return 1;
    if (p.startsWith("/PromotAdmin/my-referrals")) return 2;
    if (p.startsWith("/PromotAdmin/image-verification")) return 3;
    if (p === "/PromotAdmin" || p === "/PromotAdmin/") return 0;
    return false;
  })();

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100dvh",
        backgroundColor: SANGAM_TOKENS.parchment,
        overflowX: "clip",
      }}
    >
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: (t) => t.zIndex.drawer + 1,
          backgroundColor: SANGAM_TOKENS.midnightInk,
          borderRadius: 0,
          borderBottom: "1px solid rgba(212, 175, 55, 0.28)",
          paddingTop: "env(safe-area-inset-top, 0px)",
        }}
      >
        <Toolbar
          sx={{
            minHeight: { xs: 58, md: 64 },
            px: { xs: 1.5, sm: 2.5 },
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
            <IconButton
              color="inherit"
              aria-label="Open navigation menu"
              onClick={toggleDrawer}
              sx={{
                display: { xs: "inline-flex", md: "none" },
                minWidth: 44,
                minHeight: 44,
                borderRadius: "10px",
              }}
            >
              <MenuIcon />
            </IconButton>

            <Link
              to="/PromotAdmin"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <Box
                component="img"
                src="/girija-logo.png"
                alt="Girija Kalyana"
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: "8px",
                  objectFit: "cover",
                  border: "1px solid rgba(212, 175, 55, 0.55)",
                  flexShrink: 0,
                }}
              />
              <Typography
                variant="h6"
                noWrap
                sx={{
                  fontFamily: "'Outfit', sans-serif",
                  fontWeight: 700,
                  color: "#FFFFFF",
                  fontSize: { xs: "1.05rem", sm: "1.22rem" },
                }}
              >
                Girija Kalyana
              </Typography>
            </Link>

            <Chip
              size="small"
              label="Partner"
              sx={{
                display: { xs: "none", sm: "inline-flex" },
                height: 22,
                fontSize: "0.7rem",
                fontWeight: 700,
                backgroundColor: "rgba(212, 175, 55, 0.18)",
                color: SANGAM_TOKENS.champagneGold,
                border: "1px solid rgba(212, 175, 55, 0.45)",
              }}
            />
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              cursor: "pointer",
              borderRadius: "10px",
              px: 1,
              py: 0.5,
              "&:hover": { backgroundColor: "rgba(255,255,255,0.08)" },
            }}
            onClick={handleMenuOpen}
          >
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: SANGAM_TOKENS.champagneGold,
                color: SANGAM_TOKENS.midnightInk,
                fontSize: "0.95rem",
                fontWeight: 700,
              }}
              alt={displayName}
            >
              {initial}
            </Avatar>
            <Typography
              variant="subtitle2"
              noWrap
              sx={{
                display: { xs: "none", sm: "block" },
                ml: 1,
                mr: 0.5,
                fontWeight: 600,
                maxWidth: 140,
              }}
            >
              {displayName}
            </Typography>
            <ArrowDropDownIcon fontSize="small" />
          </Box>
        </Toolbar>
      </AppBar>

      <Menu
        anchorEl={anchorEl}
        open={openMenu}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
        PaperProps={{
          elevation: 2,
          sx: {
            width: 210,
            mt: 1,
            borderRadius: "12px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          },
        }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        <MenuItem onClick={() => navigate("/PromotAdmin/profilepage")}>
          <ListItemIcon>
            <Person fontSize="small" />
          </ListItemIcon>
          My Profile
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={handleConfirmLogout}
          sx={{ color: SANGAM_TOKENS.sindoorRose, fontWeight: 600 }}
        >
          <ListItemIcon sx={{ color: SANGAM_TOKENS.sindoorRose }}>
            <Logout fontSize="small" />
          </ListItemIcon>
          Sign Out
        </MenuItem>
      </Menu>

      <Sidebar
        isMobile={isMobile}
        open={mobileOpen}
        toggleDrawer={toggleDrawer}
        sidebarData={sidebarData}
        onLogout={handleConfirmLogout}
      />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          width: { xs: "100%", md: "calc(100% - 256px)" },
          pt: "calc(64px + env(safe-area-inset-top, 0px))",
          px: { xs: 1.5, sm: 2.5, md: 3.5 },
          pb: { xs: "calc(82px + env(safe-area-inset-bottom, 0px))", md: 4 },
          overflowX: "clip",
        }}
      >
        <Box sx={{ mt: 2 }}>
          <Outlet />
        </Box>
      </Box>

      {/* Native-feel Mobile Bottom Navigation (< 900px) */}
      <Paper
        elevation={3}
        sx={{
          display: { xs: "block", md: "none" },
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1100,
          borderRadius: 0,
          borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          backgroundColor: SANGAM_TOKENS.card,
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        <BottomNavigation
          showLabels
          value={activeBottomTab}
          onChange={(_, newValue) => {
            const target = MOBILE_NAV_ITEMS[newValue];
            if (target) navigate(target.path);
          }}
          sx={{
            height: 62,
            backgroundColor: SANGAM_TOKENS.card,
            "& .MuiBottomNavigationAction-root": {
              minWidth: 0,
              minHeight: 48,
              color: SANGAM_TOKENS.inkMuted,
              "&.Mui-selected": {
                color: SANGAM_TOKENS.midnightInk,
                "& .MuiBottomNavigationAction-label": {
                  fontWeight: 700,
                },
                "& .MuiSvgIcon-root": {
                  color: SANGAM_TOKENS.champagneText,
                },
              },
            },
          }}
        >
          {MOBILE_NAV_ITEMS.map((item) => (
            <BottomNavigationAction
              key={item.path}
              label={item.label}
              icon={item.icon}
            />
          ))}
        </BottomNavigation>
      </Paper>
    </Box>
  );
};

export default PromotersDashboard;
