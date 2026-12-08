import React, { useEffect, useState } from "react";
import "./Navbar.scss";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogContent,
  DialogActions,
  TextField,
  useTheme,
  useMediaQuery,
  Drawer,
  List,
  ListItem,
  InputAdornment,
  CircularProgress,
  Checkbox,
  FormControlLabel,
  Tooltip,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Favorite,
  HomeOutlined,
  HandshakeOutlined,
  InfoOutlined,
  ContactMailOutlined,
  SearchOutlined,
  WorkspacePremiumOutlined,
  PeopleOutline,
  PersonOutline,
  LogoutOutlined,
  DashboardOutlined,
} from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "../../utils/toast";
import { useLoginMutation, useResetpassword } from "../api/Auth";
import useAuth from "../hook/UseAuth";
import TokenService from "../token/tokenService";
import BrandLogo from "../UI/BrandLogo";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [openForgotPassword, setOpenForgotPassword] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => localStorage.getItem("remember_me") === "true");
  const [loginData, setLoginData] = useState(() => {
    const isRemember = localStorage.getItem("remember_me") === "true";
    return {
      username: isRemember ? localStorage.getItem("saved_username") || "" : "",
      password: isRemember ? localStorage.getItem("saved_password") || "" : "",
    };
  });
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [forgotPasswordError, setForgotPasswordError] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { openDialog } = (location.state as { openDialog?: boolean }) || {};

  const { mutate: login, isPending: isLoginPending } = useLoginMutation();
  const { mutate: resetPassword, isPending: isResettingPassword } = useResetpassword();

  const userRole = TokenService.getRole()?.toLowerCase();
  const dashboardPath =
    userRole === "admin"
      ? "/admin/dashboard"
      : userRole === "promoter"
      ? "/PromotAdmin"
      : "/user/userDashboard";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      setOpen(false);
      setOpenForgotPassword(false);
      setMobileMenuOpen(false);
    }
  }, [isLoggedIn, location.pathname]);

  useEffect(() => {
    if (open) {
      const isRemember = localStorage.getItem("remember_me") === "true";
      setRememberMe(isRemember);
      if (isRemember) {
        setLoginData({
          username: localStorage.getItem("saved_username") || "",
          password: localStorage.getItem("saved_password") || "",
        });
      }
    }
  }, [open]);

  useEffect(() => {
    if (openDialog) {
      setOpen(true);
    }
    const handleOpenLoginEvent = () => setOpen(true);
    window.addEventListener("open-login-dialog", handleOpenLoginEvent);
    return () => window.removeEventListener("open-login-dialog", handleOpenLoginEvent);
  }, [openDialog]);

  const handleLogin = (e?: React.FormEvent | React.KeyboardEvent | React.MouseEvent) => {
    if (e && e.preventDefault) e.preventDefault();
    if (isLoginPending) return;
    if (!loginData.username || !loginData.password) {
      toast.error("Both username and password are required");
      return;
    }
    if (rememberMe) {
      localStorage.setItem("remember_me", "true");
      localStorage.setItem("saved_username", loginData.username);
      localStorage.setItem("saved_password", loginData.password);
    } else {
      localStorage.removeItem("remember_me");
      localStorage.removeItem("saved_username");
      localStorage.removeItem("saved_password");
    }
    login(loginData, {
      onSuccess: (response: any) => {
        if (response?.success && response?.token) {
          setOpen(false);
          setMobileMenuOpen(false);
        }
      },
    });
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleOpenForgotPassword = () => {
    setOpenForgotPassword(true);
    setOtpSent(false);
    setEmail("");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setForgotPasswordError("");
  };

  const handleCloseForgotPassword = () => {
    setOpenForgotPassword(false);
    setOtpSent(false);
    setEmail("");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setForgotPasswordError("");
  };

  const handleChangeLogin = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleMobileMenu = () => setMobileMenuOpen((prev) => !prev);

  const handleBrowseClick = () => {
    setMobileMenuOpen(false);
    if (isLoggedIn) {
      navigate(userRole === "admin" ? "/admin/user-table" : userRole === "promoter" ? "/PromotAdmin/search-profiles" : "/user/viewAll");
      return;
    }
    if (location.pathname === "/") {
      document.getElementById("featured-profiles")?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/");
      setTimeout(() => {
        document.getElementById("featured-profiles")?.scrollIntoView({ behavior: "smooth" });
      }, 200);
    }
  };

  const handleSearchShortcut = () => {
    setMobileMenuOpen(false);
    if (isLoggedIn) {
      navigate(userRole === "admin" ? "/admin/user-table" : userRole === "promoter" ? "/PromotAdmin/search-profiles" : "/user/search");
      return;
    }
    setOpen(true);
  };

  const publicNavLinks: Array<{
    text: string;
    path: string;
    icon: React.ReactNode;
    action?: () => void;
  }> = [
    { text: "Home", path: "/", icon: <HomeOutlined sx={{ fontSize: 20 }} /> },
    { text: "Services", path: "/service", icon: <HandshakeOutlined sx={{ fontSize: 20 }} /> },
    { text: "Membership", path: "/membership", icon: <WorkspacePremiumOutlined sx={{ fontSize: 20 }} /> },
    { text: "About Us", path: "/about", icon: <InfoOutlined sx={{ fontSize: 20 }} /> },
    { text: "Contact", path: "/contact", icon: <ContactMailOutlined sx={{ fontSize: 20 }} /> },
  ];

  const navLinks = isLoggedIn
    ? [
        { text: "Home", path: "/", icon: <HomeOutlined sx={{ fontSize: 20 }} /> },
        { text: "Browse Profiles", action: handleBrowseClick, path: "#featured-profiles", icon: <PeopleOutline sx={{ fontSize: 20 }} /> },
        { text: "Search", action: handleSearchShortcut, path: "#search", icon: <SearchOutlined sx={{ fontSize: 20 }} /> },
        { text: "Membership", path: "/membership", icon: <WorkspacePremiumOutlined sx={{ fontSize: 20 }} /> },
        { text: "About Us", path: "/about", icon: <InfoOutlined sx={{ fontSize: 20 }} /> },
        { text: "Contact", path: "/contact", icon: <ContactMailOutlined sx={{ fontSize: 20 }} /> },
      ]
    : publicNavLinks;

  const drawerExtraLinks = isLoggedIn
    ? [
        ...navLinks,
        { text: "Assisted Services", path: "/service", icon: <HandshakeOutlined sx={{ fontSize: 20 }} /> },
      ]
    : publicNavLinks;

  const handleLogout = () => {
    navigate("/");
    TokenService.removeToken();
    window.dispatchEvent(new Event("storage"));
  };

  const handleSendOtp = () => {
    if (!email) {
      setForgotPasswordError("Email is required");
      return;
    }
    setForgotPasswordError("");

    resetPassword(
      { username: email },
      {
        onSuccess: (response: any) => {
          if (response.success) {
            setOtpSent(true);
            toast.success("OTP sent successfully");
          }
        },
        onError: (error: any) => {
          toast.error(error.response?.data?.message || "Failed to send OTP");
        },
      }
    );
  };

  const handleResetPassword = () => {
    if (newPassword !== confirmPassword) {
      setForgotPasswordError("Passwords do not match");
      return;
    }
    if (!otp || !newPassword || !confirmPassword) {
      setForgotPasswordError("All fields are required");
      return;
    }

    resetPassword(
      {
        username: email,
        otp,
        newPassword,
      },
      {
        onSuccess: () => {
          toast.success("Password reset successfully");
          handleCloseForgotPassword();
        },
        onError: (error: any) => {
          toast.error(error.response?.data?.message || "Failed to reset password");
        },
      }
    );
  };

  return (
    <div className="navbar-main-container">
      <header className={`navbar-container ${scrolled ? "scrolled" : ""}`}>
        <div className="navbar-pill">
          {/* Left: Brand Logo */}
          <BrandLogo variant="dark" compact={isMobile} />

          {/* Center: Desktop Nav Links */}
          <Box
            component="nav"
            aria-label="Primary Navigation"
            sx={{
              display: { xs: "none", lg: "flex" },
              alignItems: "center",
              gap: 0.5,
            }}
          >
            {navLinks.map((item) => {
              const isActive = item.path === location.pathname;
              return item.action ? (
                <Button
                  key={item.text}
                  onClick={item.action}
                  sx={{
                    color: "#292323",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    px: 1.5,
                    py: 0.8,
                    minHeight: 40,
                    borderRadius: "9999px",
                    "&:hover": {
                      color: "#722F43",
                      backgroundColor: "rgba(114, 47, 67, 0.06)",
                      boxShadow: "none",
                    },
                  }}
                >
                  {item.text}
                </Button>
              ) : (
                <Button
                  key={item.text}
                  component={Link}
                  to={item.path}
                  sx={{
                    color: isActive ? "#722F43" : "#292323",
                    fontWeight: isActive ? 700 : 600,
                    fontSize: "0.9rem",
                    px: 1.5,
                    py: 0.8,
                    minHeight: 40,
                    borderRadius: "9999px",
                    backgroundColor: isActive ? "rgba(114, 47, 67, 0.09)" : "transparent",
                    "&:hover": {
                      color: "#722F43",
                      backgroundColor: "rgba(114, 47, 67, 0.07)",
                      boxShadow: "none",
                    },
                  }}
                >
                  {item.text}
                </Button>
              );
            })}
          </Box>

          {/* Right: Desktop Auth CTAs + Mobile Shortcuts */}
          <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1 } }}>
            {/* Mobile Compact Shortcuts */}
            <Box sx={{ display: { xs: "flex", lg: "none" }, alignItems: "center", gap: 0.5 }}>
              {isLoggedIn && (
                <Tooltip title="Search Profiles">
                  <IconButton
                    onClick={handleSearchShortcut}
                    aria-label="Search profiles"
                    sx={{
                      width: 44,
                      height: 44,
                      color: "#722F43",
                      "&:hover": { backgroundColor: "rgba(114, 47, 67, 0.08)" },
                    }}
                  >
                    <SearchOutlined fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}

              {isLoggedIn ? (
                <Tooltip title="My Dashboard">
                  <IconButton
                    onClick={() => navigate(dashboardPath)}
                    aria-label="Go to dashboard"
                    sx={{
                      width: 44,
                      height: 44,
                      color: "#722F43",
                      backgroundColor: "rgba(114, 47, 67, 0.08)",
                      "&:hover": { backgroundColor: "rgba(114, 47, 67, 0.14)" },
                    }}
                  >
                    <DashboardOutlined fontSize="small" />
                  </IconButton>
                </Tooltip>
              ) : (
                <Tooltip title="Member Login">
                  <IconButton
                    onClick={handleOpen}
                    aria-label="Member login"
                    sx={{
                      width: 44,
                      height: 44,
                      color: "#722F43",
                      "&:hover": { backgroundColor: "rgba(114, 47, 67, 0.08)" },
                    }}
                  >
                    <PersonOutline fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}

              <IconButton
                onClick={toggleMobileMenu}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                sx={{
                  width: 44,
                  height: 44,
                  color: "#722F43",
                  "&:hover": { backgroundColor: "rgba(114, 47, 67, 0.08)" },
                }}
              >
                {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
              </IconButton>
            </Box>

            {/* Desktop Auth Buttons */}
            <Box sx={{ display: { xs: "none", lg: "flex" }, alignItems: "center", gap: 1.25 }}>
              {isLoggedIn ? (
                <>
                  <Button
                    variant="contained"
                    onClick={() => navigate(dashboardPath)}
                    startIcon={<DashboardOutlined sx={{ fontSize: 18 }} />}
                    sx={{
                      backgroundColor: "#722F43",
                      color: "#FFFFFF",
                      borderRadius: "9999px",
                      px: 2.25,
                      height: 42,
                      fontWeight: 600,
                      "&:hover": { backgroundColor: "#542030" },
                    }}
                  >
                    Dashboard
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={handleLogout}
                    startIcon={<LogoutOutlined sx={{ fontSize: 17 }} />}
                    sx={{
                      borderColor: "rgba(114, 47, 67, 0.35)",
                      color: "#722F43",
                      borderRadius: "9999px",
                      px: 2,
                      height: 42,
                      fontWeight: 600,
                      "&:hover": {
                        borderColor: "#722F43",
                        backgroundColor: "rgba(114, 47, 67, 0.06)",
                        boxShadow: "none",
                      },
                    }}
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="text"
                    onClick={handleOpen}
                    sx={{
                      color: "#292323",
                      fontWeight: 700,
                      fontSize: "0.92rem",
                      px: 2,
                      height: 42,
                      borderRadius: "9999px",
                      "&:hover": {
                        color: "#722F43",
                        backgroundColor: "rgba(114, 47, 67, 0.06)",
                        boxShadow: "none",
                      },
                    }}
                  >
                    Login
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => navigate("/register")}
                    sx={{
                      backgroundColor: "#722F43",
                      color: "#FFFFFF",
                      borderRadius: "9999px",
                      px: 2.6,
                      height: 42,
                      fontWeight: 600,
                      fontSize: "0.92rem",
                      boxShadow: "0 4px 14px rgba(114, 47, 67, 0.25)",
                      "&:hover": {
                        backgroundColor: "#542030",
                      },
                    }}
                  >
                    Register
                  </Button>
                </>
              )}
            </Box>
          </Box>
        </div>
      </header>

      {/* Mobile Navigation Drawer — Royal Burgundy */}
      <Drawer
        anchor="right"
        open={mobileMenuOpen}
        onClose={toggleMobileMenu}
        PaperProps={{
          sx: {
            width: "min(310px, 86vw)",
            background: "linear-gradient(180deg, #542030 0%, #722F43 60%, #542030 100%)",
            color: "#FFFFFF",
            boxShadow: "-8px 0 32px rgba(41, 35, 35, 0.35)",
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        <Box sx={{ p: 2.5, pb: "92px", display: "flex", flexDirection: "column", height: "100%", overflowY: "auto" }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              pb: 2,
              borderBottom: "1px solid rgba(196, 154, 85, 0.3)",
            }}
          >
            <BrandLogo variant="light" compact />
            <IconButton
              onClick={toggleMobileMenu}
              aria-label="Close navigation drawer"
              sx={{
                width: 44,
                height: 44,
                color: "#D6B77B",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.16)" },
              }}
            >
              <CloseIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Box>

          <List sx={{ py: 1 }}>
            {drawerExtraLinks.map((item) => {
              const isActive = item.path === location.pathname;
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
                          color: isActive ? "#D6B77B" : "rgba(255, 255, 255, 0.78)",
                          display: "flex",
                        }}
                      >
                        {item.icon}
                      </Box>
                    }
                    sx={{
                      justifyContent: "flex-start",
                      px: 2,
                      py: 1.15,
                      minHeight: 46,
                      borderRadius: "12px",
                      backgroundColor: isActive ? "rgba(196, 154, 85, 0.2)" : "transparent",
                      borderLeft: isActive ? "3px solid #D6B77B" : "3px solid transparent",
                      color: isActive ? "#FAF6F0" : "rgba(255, 255, 255, 0.9)",
                      fontWeight: isActive ? 700 : 500,
                      fontSize: "0.95rem",
                      "&:hover": {
                        backgroundColor: "rgba(255, 255, 255, 0.1)",
                        color: "#FFFFFF",
                        boxShadow: "none",
                      },
                    }}
                  >
                    {item.text}
                  </Button>
                </ListItem>
              );
            })}
          </List>

          <Box sx={{ pt: 2, borderTop: "1px solid rgba(196, 154, 85, 0.25)", display: "flex", flexDirection: "column", gap: 1.25 }}>
            {isLoggedIn ? (
              <>
                <Button
                  variant="contained"
                  fullWidth
                  component={Link}
                  to={dashboardPath}
                  onClick={toggleMobileMenu}
                  sx={{
                    backgroundColor: "#C49A55",
                    color: "#292323",
                    fontWeight: 700,
                    minHeight: 46,
                    borderRadius: "9999px",
                    "&:hover": { backgroundColor: "#D6B77B" },
                  }}
                >
                  My Dashboard
                </Button>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => {
                    handleLogout();
                    toggleMobileMenu();
                  }}
                  sx={{
                    borderColor: "rgba(255, 255, 255, 0.35)",
                    color: "#FFFFFF",
                    minHeight: 44,
                    borderRadius: "9999px",
                    "&:hover": { borderColor: "#D6B77B", backgroundColor: "rgba(255,255,255,0.08)" },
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
                  onClick={() => {
                    handleOpen();
                    toggleMobileMenu();
                  }}
                  sx={{
                    backgroundColor: "#C49A55",
                    color: "#292323",
                    fontWeight: 700,
                    minHeight: 46,
                    borderRadius: "9999px",
                    "&:hover": { backgroundColor: "#D6B77B" },
                  }}
                >
                  Member Login
                </Button>
                <Button
                  variant="outlined"
                  fullWidth
                  component={Link}
                  to="/register"
                  onClick={toggleMobileMenu}
                  sx={{
                    borderColor: "rgba(214, 183, 123, 0.7)",
                    color: "#FAF6F0",
                    fontWeight: 600,
                    minHeight: 46,
                    borderRadius: "9999px",
                    "&:hover": { borderColor: "#D6B77B", backgroundColor: "rgba(255,255,255,0.08)" },
                  }}
                >
                  Create Free Profile
                </Button>
              </>
            )}

            <Box
              sx={{
                mt: 1,
                p: 1.5,
                borderRadius: "12px",
                backgroundColor: "rgba(0, 0, 0, 0.22)",
                border: "1px solid rgba(196, 154, 85, 0.25)",
                textAlign: "center",
              }}
            >
              <Typography variant="caption" sx={{ color: "#D6B77B", fontWeight: 700, display: "block", letterSpacing: "0.06em" }}>
                ADMIN-VERIFIED PROFILES
              </Typography>
            </Box>
          </Box>
        </Box>
      </Drawer>

      {/* Member Login Dialog — Royal Burgundy */}
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "18px",
            overflow: "hidden",
            border: "1px solid rgba(196, 154, 85, 0.4)",
            boxShadow: "0 24px 60px rgba(41, 35, 35, 0.28)",
          },
        }}
      >
        <Box
          sx={{
            background: "linear-gradient(135deg, #542030 0%, #722F43 100%)",
            py: 3.25,
            px: 3,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 0.75,
            position: "relative",
            borderBottom: "2px solid #C49A55",
          }}
        >
          <IconButton
            onClick={handleClose}
            aria-label="Close login modal"
            sx={{ position: "absolute", top: 10, right: 10, color: "rgba(255,255,255,0.8)", width: 40, height: 40 }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              backgroundColor: "rgba(196, 154, 85, 0.18)",
              border: "1.5px solid #D6B77B",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 0.5,
            }}
          >
            <Favorite sx={{ color: "#D6B77B", fontSize: 22 }} />
          </Box>
          <Typography
            variant="h5"
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              color: "#FFFFFF",
              fontWeight: 700,
              textAlign: "center",
            }}
          >
            Welcome Back
          </Typography>
          <Typography variant="body2" sx={{ color: "rgba(250, 246, 240, 0.85)", fontSize: "0.9rem" }}>
            Sign in to your Girija Kalyana account
          </Typography>
        </Box>

        <DialogContent sx={{ px: 3, pt: 3, pb: 1.5, backgroundColor: "#FAF6F0" }}>
          <Box
            component="form"
            id="login-form"
            onSubmit={handleLogin}
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
          >
            <TextField
              fullWidth
              label="Email / Username"
              name="username"
              value={loginData.username}
              onChange={handleChangeLogin}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleLogin(e);
              }}
              variant="outlined"
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email sx={{ color: "#722F43", fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              label="Password"
              name="password"
              value={loginData.password}
              onChange={handleChangeLogin}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleLogin(e);
              }}
              type={showLoginPassword ? "text" : "password"}
              variant="outlined"
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock sx={{ color: "#722F43", fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      aria-label={showLoginPassword ? "Hide password" : "Show password"}
                      edge="end"
                      size="small"
                    >
                      {showLoginPassword ? (
                        <VisibilityOff sx={{ fontSize: 20, color: "#77716E" }} />
                      ) : (
                        <Visibility sx={{ fontSize: 20, color: "#77716E" }} />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={rememberMe}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setRememberMe(checked);
                      if (!checked) {
                        localStorage.removeItem("remember_me");
                        localStorage.removeItem("saved_username");
                        localStorage.removeItem("saved_password");
                      }
                    }}
                    size="small"
                    sx={{
                      color: "#722F43",
                      "&.Mui-checked": { color: "#722F43" },
                    }}
                  />
                }
                label={<Typography variant="body2" sx={{ color: "#292323", fontSize: "0.85rem" }}>Remember me</Typography>}
              />
              <Typography
                variant="body2"
                sx={{
                  cursor: "pointer",
                  color: "#722F43",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  "&:hover": { textDecoration: "underline" },
                }}
                onClick={handleOpenForgotPassword}
              >
                Forgot Password?
              </Typography>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, pt: 1.5, flexDirection: "column", gap: 1.25, backgroundColor: "#FAF6F0" }}>
          <Button
            variant="contained"
            fullWidth
            type="submit"
            form="login-form"
            disabled={isLoginPending}
            sx={{
              minHeight: 46,
              borderRadius: "9999px",
              fontWeight: 700,
              fontSize: "0.98rem",
              backgroundColor: "#722F43",
              "&:hover": { backgroundColor: "#542030" },
            }}
          >
            {isLoginPending ? <CircularProgress size={22} color="inherit" /> : "Sign In"}
          </Button>

          <Typography variant="body2" sx={{ textAlign: "center", color: "#77716E", mt: 0.5 }}>
            Don&apos;t have an account?{" "}
            <Box
              component="span"
              sx={{
                color: "#722F43",
                cursor: "pointer",
                fontWeight: 700,
                "&:hover": { textDecoration: "underline" },
              }}
              onClick={() => {
                handleClose();
                navigate("/register");
              }}
            >
              Register Free
            </Box>
          </Typography>

          <Typography variant="body2" sx={{ textAlign: "center", color: "#77716E", fontSize: "0.84rem" }}>
            Are you a Promoter / Partner?{" "}
            <Box
              component="span"
              sx={{
                color: "#9B7435",
                cursor: "pointer",
                fontWeight: 700,
                "&:hover": { textDecoration: "underline", color: "#722F43" },
              }}
              onClick={() => {
                handleClose();
                navigate("/promoter/login");
              }}
            >
              Promoter Login
            </Box>
          </Typography>
        </DialogActions>
      </Dialog>

      {/* Forgot Password Dialog — Royal Burgundy */}
      <Dialog
        open={openForgotPassword}
        onClose={handleCloseForgotPassword}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "18px",
            overflow: "hidden",
            border: "1px solid rgba(196, 154, 85, 0.4)",
          },
        }}
      >
        <Box
          sx={{
            background: "linear-gradient(135deg, #542030 0%, #722F43 100%)",
            py: 3,
            px: 3,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 0.5,
            position: "relative",
            borderBottom: "2px solid #C49A55",
          }}
        >
          <IconButton
            onClick={handleCloseForgotPassword}
            aria-label="Close forgot password modal"
            sx={{ position: "absolute", top: 10, right: 10, color: "rgba(255,255,255,0.8)" }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
          <Typography
            variant="h6"
            sx={{ fontFamily: "'Playfair Display', Georgia, serif", color: "#FFFFFF", fontWeight: 700 }}
          >
            {otpSent ? "Reset Your Password" : "Forgot Password"}
          </Typography>
          <Typography variant="body2" sx={{ color: "rgba(250, 246, 240, 0.85)", textAlign: "center" }}>
            {otpSent ? "Enter your OTP and new password" : "We'll send a verification OTP to your registered email"}
          </Typography>
        </Box>
        <DialogContent sx={{ backgroundColor: "#FAF6F0", pt: 3 }}>
          <Box component="form" sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {!otpSent ? (
              <TextField
                fullWidth
                label="Registered Email Address"
                variant="outlined"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            ) : (
              <>
                <TextField
                  fullWidth
                  label="6-Digit OTP"
                  variant="outlined"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
                <TextField
                  fullWidth
                  label="New Password"
                  variant="outlined"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowNewPassword(!showNewPassword)} edge="end">
                          {showNewPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  fullWidth
                  label="Confirm Password"
                  variant="outlined"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </>
            )}
            {forgotPasswordError && (
              <Typography color="error" variant="body2" textAlign="center">
                {forgotPasswordError}
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 1, flexDirection: "column", gap: 1.25, backgroundColor: "#FAF6F0" }}>
          <Button
            variant="contained"
            fullWidth
            onClick={otpSent ? handleResetPassword : handleSendOtp}
            disabled={isResettingPassword}
            sx={{
              minHeight: 46,
              borderRadius: "9999px",
              fontWeight: 700,
              backgroundColor: "#722F43",
              "&:hover": { backgroundColor: "#542030" },
            }}
          >
            {isResettingPassword ? <CircularProgress size={22} color="inherit" /> : otpSent ? "Reset Password" : "Send OTP"}
          </Button>
          <Button
            variant="outlined"
            fullWidth
            onClick={handleCloseForgotPassword}
            sx={{ minHeight: 44, borderRadius: "9999px", borderColor: "#E8D8D0", color: "#292323" }}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Navbar;
