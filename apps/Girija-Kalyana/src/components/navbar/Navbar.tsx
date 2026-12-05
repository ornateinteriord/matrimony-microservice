import React, { useState } from "react";
import "./Navbar.scss";
import {
  Button,
  Typography,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import {
  HomeOutlined,
  HandshakeOutlined,
  InfoOutlined,
  ContactMailOutlined,
  LoginRounded,
  LogoutRounded,
  PersonAddAlt1Rounded,
  DashboardRounded,
} from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { SANGAM_TOKENS } from "../../theme/theme";
import useAuth from "../hook/UseAuth";
import TokenService from "../token/tokenService";
import BrandLogo from "../UI/BrandLogo";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const toggleMobileMenu = () => setMobileMenuOpen((prev) => !prev);

  const menuItems = [
    { text: "Home", path: "/", icon: <HomeOutlined sx={{ fontSize: 20 }} /> },
    { text: "Service", path: "/service", icon: <HandshakeOutlined sx={{ fontSize: 20 }} /> },
    { text: "About Us", path: "/about", icon: <InfoOutlined sx={{ fontSize: 20 }} /> },
    { text: "Privacy Policy", path: "/privacy-policy", icon: <PolicyOutlined sx={{ fontSize: 20 }} /> },
    { text: "Contact Us", path: "/contact", icon: <ContactMailOutlined sx={{ fontSize: 20 }} /> },
  ];

  const getDashboardPath = () => {
    const role = TokenService.getRole()?.toLowerCase();
    if (role === "admin") return "/admin/dashboard";
    if (role === "promoter") return "/PromotAdmin";
    return "/user/userDashboard";
  };

  const handleLogout = () => {
    TokenService.removeToken();
    window.dispatchEvent(new Event("storage"));
    navigate("/", { replace: true });
  };

  return (
    <div className="navbar-main-container">
      <div className="navbar-container">
        <div className="navbar">
          {/* Mobile Menu Button */}
          <IconButton
            className="menu-button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            onClick={toggleMobileMenu}
            sx={{
              display: { xs: "flex", md: "none" },
              color: "#fff",
              borderRadius: "10px",
              minWidth: 44,
              minHeight: 44,
            }}
          >
            {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </IconButton>

          {/* Logo/Brand Name */}
          <Link
            to="/"
            style={{
              textDecoration: "none",
              color: "#fff",
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <Box
              component="img"
              src="/girija-logo.png"
              alt="Girija Kalyana"
              sx={{
                width: 32,
                height: 32,
                borderRadius: "8px",
                objectFit: "cover",
                border: "1px solid rgba(212, 175, 55, 0.45)",
                flexShrink: 0,
              }}
            />
            <Typography
              variant="h5"
              sx={{
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 700,
                fontSize: { xs: "1.22rem", sm: "1.35rem", md: "1.48rem" },
                whiteSpace: "nowrap",
                color: "#fff",
                letterSpacing: "0.01em",
              }}
            >
              Girija Kalyana
            </Typography>
          </Link>

          {/* Desktop Menu */}
          <Box
            component="nav"
            aria-label="Primary Navigation"
            sx={{
              display: { xs: "none", md: "flex" },
              flexGrow: 1,
              justifyContent: "center",
              marginLeft: "16px",
            }}
          >
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;

              return (
                <Button
                  key={item.text}
                  component={Link}
                  to={item.path}
                  sx={{
                    color: isActive ? SANGAM_TOKENS.champagneGold : "rgba(255,255,255,0.88)",
                    fontWeight: isActive ? 700 : 500,
                    fontSize: "0.95rem",
                    textTransform: "none",
                    margin: "0 6px",
                    borderRadius: "8px",
                    position: "relative",
                    "&:hover": {
                      color: SANGAM_TOKENS.champagneGold,
                      backgroundColor: "rgba(255,255,255,0.06)",
                    },
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      bottom: "4px",
                      left: "10px",
                      right: "10px",
                      height: "2px",
                      borderRadius: "2px",
                      backgroundColor: SANGAM_TOKENS.champagneGold,
                      transform: isActive ? "scaleX(1)" : "scaleX(0)",
                      transition: "transform 0.25s ease",
                    },
                  }}
                >
                  {item.text}
                </Button>
              );
            })}
          </Box>

          {/* Auth Buttons */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
            {isLoggedIn ? (
              <>
                <Button
                  variant="contained"
                  component={Link}
                  to={getDashboardPath()}
                  sx={{
                    backgroundColor: SANGAM_TOKENS.champagneGold,
                    color: SANGAM_TOKENS.inkPrimary,
                    fontWeight: 700,
                    minHeight: 40,
                    px: 2.25,
                    borderRadius: "10px",
                    textTransform: "none",
                    display: { xs: "none", sm: "inline-flex" },
                    "&:hover": {
                      backgroundColor: "#C49B26",
                    },
                  }}
                >
                  Dashboard
                </Button>
                <Button
                  variant="outlined"
                  onClick={handleLogout}
                  sx={{
                    borderColor: "rgba(255, 255, 255, 0.3)",
                    color: "#fff",
                    fontWeight: 600,
                    minHeight: 40,
                    px: 2,
                    borderRadius: "10px",
                    textTransform: "none",
                    display: { xs: "none", sm: "inline-flex" },
                    "&:hover": {
                      borderColor: SANGAM_TOKENS.champagneGold,
                      backgroundColor: "rgba(255, 255, 255, 0.08)",
                    },
                  }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outlined"
                  component={Link}
                  to="/login"
                  sx={{
                    borderColor: "rgba(212, 175, 55, 0.55)",
                    color: "#FFFFFF",
                    fontWeight: 600,
                    minHeight: 40,
                    px: 2.25,
                    borderRadius: "10px",
                    textTransform: "none",
                    display: { xs: "none", sm: "inline-flex" },
                    "&:hover": {
                      borderColor: SANGAM_TOKENS.champagneGold,
                      backgroundColor: "rgba(212, 175, 55, 0.12)",
                    },
                  }}
                >
                  Sign In
                </Button>
                <Button
                  variant="contained"
                  component={Link}
                  to="/register"
                  sx={{
                    backgroundColor: SANGAM_TOKENS.champagneGold,
                    color: SANGAM_TOKENS.inkPrimary,
                    fontWeight: 700,
                    minHeight: 40,
                    px: 2.25,
                    borderRadius: "10px",
                    textTransform: "none",
                    display: { xs: "none", md: "inline-flex" },
                    "&:hover": {
                      backgroundColor: "#C49B26",
                    },
                  }}
                >
                  Register Free
                </Button>
              </>
            )}
          </Box>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <Drawer
        anchor="right"
        open={mobileMenuOpen}
        onClose={toggleMobileMenu}
        sx={{
          "& .MuiDrawer-paper": {
            width: "295px",
            maxWidth: "85vw",
            background: "linear-gradient(180deg, #881337 0%, #0F172A 55%, #07101E 100%)",
            color: "#F8FAFC",
            borderRight: "1px solid rgba(212, 175, 55, 0.22)",
            boxShadow: "8px 0 32px rgba(0, 0, 0, 0.45)",
          },
        }}
      >
        <Box
          sx={{
            p: 2.5,
            display: "flex",
            flexDirection: "column",
            height: "100%",
          }}
        >
          {/* Drawer Brand Header */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              pb: 2,
              mb: 1,
              borderBottom: "1px solid rgba(212, 175, 55, 0.25)",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
              <Box
                component="img"
                src="/girija-logo.png"
                alt="Girija Kalyana"
                sx={{
                  width: 40,
                  height: 40,
                  flexShrink: 0,
                  borderRadius: "10px",
                  objectFit: "cover",
                  border: "1px solid rgba(212, 175, 55, 0.45)",
                }}
              />
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="h6"
                  component="div"
                  sx={{
                    fontFamily: "'Outfit', sans-serif",
                    fontWeight: 700,
                    fontSize: "1.18rem",
                    color: "#FFFFFF",
                    letterSpacing: "0.01em",
                    lineHeight: 1.15,
                  }}
                >
                  Girija Kalyana
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: "#D4AF37",
                    fontSize: "0.72rem",
                    fontWeight: 600,
                    letterSpacing: "0.4px",
                    display: "block",
                  }}
                >
                  Trusted Matrimony Portal
                </Typography>
              </Box>
            </Box>
            <IconButton
              onClick={toggleMobileMenu}
              aria-label="Close navigation menu"
              sx={{
                width: 44,
                height: 44,
                color: "#D6B77B",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                borderRadius: "10px",
                "&:hover": {
                  backgroundColor: "rgba(212, 175, 55, 0.18)",
                },
              }}
            >
              <CloseIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Box>

          {/* Navigation Links */}
          <List sx={{ py: 1, flex: 1 }}>
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <ListItem key={item.text} disablePadding sx={{ my: 0.4 }}>
                  <Button
                    {...(item.action
                      ? { onClick: item.action }
                      : { component: Link, to: item.path, onClick: toggleMobileMenu })}
                    fullWidth
                    startIcon={
                      <Box
                        sx={{
                          color: isActive ? "#D4AF37" : "rgba(248, 250, 252, 0.72)",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        {item.icon}
                      </Box>
                    }
                    sx={{
                      justifyContent: "flex-start",
                      px: 2,
                      py: 1.15,
                      borderRadius: "12px",
                      backgroundColor: isActive
                        ? "rgba(212, 175, 55, 0.16)"
                        : "transparent",
                      borderLeft: isActive
                        ? "4px solid #D4AF37"
                        : "4px solid transparent",
                      color: isActive ? "#FFFFFF" : "rgba(248, 250, 252, 0.88)",
                      fontWeight: isActive ? 700 : 500,
                      fontSize: "0.95rem",
                      "&:hover": {
                        backgroundColor: "rgba(255, 255, 255, 0.08)",
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    {item.text}
                  </Button>
                </ListItem>
              );
            })}
          </List>

          {/* Bottom Action Buttons */}
          <Box
            sx={{
              pt: 2,
              mt: "auto",
              borderTop: "1px solid rgba(255, 255, 255, 0.12)",
              display: "flex",
              flexDirection: "column",
              gap: 1.25,
            }}
          >
            {isLoggedIn ? (
              <>
                <Button
                  variant="contained"
                  fullWidth
                  component={Link}
                  to={getDashboardPath()}
                  onClick={toggleMobileMenu}
                  startIcon={<DashboardRounded />}
                  sx={{
                    background: "linear-gradient(135deg, #D4AF37 0%, #F5E07B 50%, #B38F26 100%)",
                    color: "#881337",
                    fontWeight: 700,
                    height: "44px",
                    borderRadius: "12px",
                    textTransform: "none",
                    fontSize: "0.95rem",
                    boxShadow: "0 4px 14px rgba(212, 175, 55, 0.3)",
                    "&:hover": {
                      background: "linear-gradient(135deg, #F5E07B 0%, #D4AF37 100%)",
                    },
                  }}
                >
                  My Dashboard
                </Button>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<LogoutRounded />}
                  onClick={() => {
                    toggleMobileMenu();
                    handleLogout();
                  }}
                  sx={{
                    borderColor: "rgba(255, 255, 255, 0.28)",
                    color: "#FFFFFF",
                    fontWeight: 600,
                    height: "42px",
                    borderRadius: "12px",
                    textTransform: "none",
                    "&:hover": {
                      borderColor: "#D4AF37",
                      backgroundColor: "rgba(255, 255, 255, 0.08)",
                    },
                  }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="contained"
                  fullWidth
                  component={Link}
                  to="/login"
                  onClick={toggleMobileMenu}
                  startIcon={<LoginRounded />}
                  sx={{
                    background: "linear-gradient(135deg, #D4AF37 0%, #F5E07B 50%, #B38F26 100%)",
                    color: "#881337",
                    fontWeight: 700,
                    height: "44px",
                    borderRadius: "12px",
                    textTransform: "none",
                    fontSize: "0.95rem",
                    boxShadow: "0 4px 14px rgba(212, 175, 55, 0.3)",
                    "&:hover": {
                      background: "linear-gradient(135deg, #F5E07B 0%, #D4AF37 100%)",
                    },
                  }}
                >
                  Login
                </Button>
                <Button
                  variant="outlined"
                  fullWidth
                  component={Link}
                  to="/register"
                  onClick={toggleMobileMenu}
                  startIcon={<PersonAddAlt1Rounded />}
                  sx={{
                    borderColor: "rgba(212, 175, 55, 0.45)",
                    color: "#F8FAFC",
                    fontWeight: 600,
                    height: "42px",
                    borderRadius: "12px",
                    textTransform: "none",
                    "&:hover": {
                      borderColor: "#D4AF37",
                      backgroundColor: "rgba(212, 175, 55, 0.1)",
                    },
                  }}
                >
                  Register Free
                </Button>
              </>
            )}
          </Box>
        </Box>
      </Drawer>
    </div>
  );
};

export default Navbar;