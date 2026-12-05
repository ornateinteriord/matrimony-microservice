import React, { useState } from "react";
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  ListItemIcon,
  Avatar,
  Divider,
  IconButton,
  useTheme,
  useMediaQuery,
  Menu,
  MenuItem,
} from "@mui/material";
import {
  Logout,
  Menu as MenuIcon,
  Person,
  ArrowDropDown as ArrowDropDownIcon,
  Settings,
  Lock,
} from "@mui/icons-material";
import sidebarData from "./sidebar/data";
import AdminProfileDialog from "../Adminprofile/AdminProfile";
import Sidebar from "./sidebar/Sidebar";
import { Outlet, useNavigate } from "react-router-dom";
import TokenService from "../token/tokenService";

const PromotersDashboard = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [open, setOpen] = useState(!isMobile);
  const [anchorEl, setAnchorEl] = useState(null);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const openMenu = Boolean(anchorEl);
  const navigation = useNavigate();
  const decodedToken = TokenService.decodeToken();
  const displayName = decodedToken?.first_name || decodedToken?.username || "Promoter";
  const initial = displayName.charAt(0).toUpperCase();
  const toggleDrawer = () => setOpen(!open);
  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);
  const handleProfileDialogOpen = () => {
    setProfileDialogOpen(true);
    handleMenuClose();
  };

  const handleConfirmLogout = () => {
    TokenService.removeToken();
    localStorage.removeItem("promoter_token");
    window.dispatchEvent(new Event("storage"));
    navigation("/", { replace: true });
  };


  return (
    <Box sx={{ display: "flex", minHeight: "100vh", backgroundColor: "#FAF6F0" }}>
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          background: "linear-gradient(135deg, #542030 0%, #722F43 100%)",
          boxShadow: "0 4px 16px rgba(84, 32, 48, 0.18)",
          borderBottom: "2px solid #C49A55",
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            onClick={toggleDrawer}
            edge="start"
            sx={{ mr: 2, display: { xs: "inline-flex", sm: "none" }, width: 44, height: 44 }}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            variant="h6"
            noWrap
            component="div"
            sx={{
              flexGrow: 1,
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              color: "#FAF6F0",
              letterSpacing: "0.02em",
            }}
          >
            Girija Kalyana <span style={{ color: "#D6B77B", fontSize: "0.85em" }}>Partner Portal</span>
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center" }}>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                "&:hover": { backgroundColor: "rgba(255,255,255,0.1)" },
                borderRadius: 1,
                p: 0.5,
              }}
              onClick={handleMenuOpen}
            >
              <Avatar
                sx={{
                  width: 40,
                  height: 40,
                  bgcolor: "#D4AF37",
                  color: "#800000",
                  fontSize: "1.2rem",
                  fontWeight: "bold",
                  border: "2px solid #ffffff",
                }}
                alt={displayName}
              >
                {initial}
              </Avatar>
              <Typography
                variant="subtitle1"
                sx={{ ml: 1, mr: 1, fontWeight: "bold" }}
              >
                {displayName}
              </Typography>
              <ArrowDropDownIcon />
            </Box>
          </Box>
        </Toolbar>
      </AppBar>

      <Menu
        anchorEl={anchorEl}
        open={openMenu}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
        PaperProps={{
          elevation: 3,
          sx: {
            width: 250,
            overflow: "visible",
            mt: 1.5,
            "& .MuiAvatar-root": {
              width: 32,
              height: 32,
              ml: -0.5,
              mr: 1,
            },
            "&:before": {
              content: '""',
              display: "block",
              position: "absolute",
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: "background.paper",
              transform: "translateY(-50%) rotate(45deg)",
              zIndex: 0,
            },
          },
        }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        <MenuItem onClick={handleProfileDialogOpen}>
          <ListItemIcon>
            <Person fontSize="small" />
          </ListItemIcon>
          My Profile
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <Settings fontSize="small" />
          </ListItemIcon>
          Account Settings
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <Lock fontSize="small" />
          </ListItemIcon>
          Lock
        </MenuItem>
        <MenuItem onClick={handleConfirmLogout}>
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>

      <Sidebar
        isMobile={isMobile}
        open={open}
        toggleDrawer={toggleDrawer}
        sidebarData={sidebarData}
        onLogout={handleConfirmLogout}
      />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: "100%",
          maxWidth: "100%",
          overflowX: "hidden",
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>

      <AdminProfileDialog
        open={profileDialogOpen}
        onClose={() => setProfileDialogOpen(false)}
      />
    </Box>
  );
};

export default PromotersDashboard;
