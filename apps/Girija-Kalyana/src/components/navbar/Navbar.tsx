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
  ListItemText,
  InputAdornment,
  CircularProgress,
  Checkbox,
  FormControlLabel,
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
  PolicyOutlined,
  ContactMailOutlined,
} from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useLoginMutation, useResetPasswordMutation } from "../api/Auth";
import useAuth from "../hook/UseAuth";
import TokenService from "../token/tokenService";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [openForgotPassword, setOpenForgotPassword] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
  const { openDialog } = location.state || {};

  const { mutate: login, isPending: isLoginPending } = useLoginMutation();
  const { mutate: resetPassword, isPending: isResettingPassword } = useResetPasswordMutation();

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

  const handleLogin = (e?: React.FormEvent | React.KeyboardEvent | React.MouseEvent) => {
    if (e && e.preventDefault) e.preventDefault();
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
    login(loginData);
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  useEffect(() => {
    if (openDialog) {
      setOpen(true);
    }
    const handleOpenLoginEvent = () => setOpen(true);
    window.addEventListener("open-login-dialog", handleOpenLoginEvent);
    return () => window.removeEventListener("open-login-dialog", handleOpenLoginEvent);
  }, [openDialog]);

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

  const handleChangeLogin = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleMobileMenu = () => setMobileMenuOpen((prev) => !prev);

  const menuItems = [
    { text: "Home", path: "/", icon: <HomeOutlined sx={{ fontSize: 22 }} /> },
    { text: "Services", path: "/service", icon: <HandshakeOutlined sx={{ fontSize: 22 }} /> },
    { text: "About Us", path: "/about", icon: <InfoOutlined sx={{ fontSize: 22 }} /> },
    { text: "Privacy Policy", path: "/privacy-policy", icon: <PolicyOutlined sx={{ fontSize: 22 }} /> },
    { text: "Contact Us", path: "/contact", icon: <ContactMailOutlined sx={{ fontSize: 22 }} /> },
  ];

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

    resetPassword({ username: email }, {
      onSuccess: (response) => {
        if (response.success) {
          setOtpSent(true);
          toast.success("OTP sent successfully");
        }
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to send OTP");
      }
    });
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

    resetPassword({
      username: email,
      otp,
      newPassword,
    }, {
      onSuccess: () => {
        toast.success("Password reset successfully");
        handleCloseForgotPassword();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message);
      }
    });
  };

  return (
    <div className="navbar-main-container">
      <div className="navbar-container">
        <div className="navbar">
          {/* Mobile Menu Button */}
          <IconButton
            className="menu-button"
            onClick={toggleMobileMenu}
            sx={{
              display: { xs: "flex", md: "none" },
              color: "#fff",
            }}
          >
            {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </IconButton>

          {/* Logo/Brand Name */}
          <Typography
            variant="h5"
            component={Link}
            to="/"
            sx={{
              fontWeight: "bold",
              fontSize: { xs: "1.5rem", sm: "1.5rem", md: "1.75rem" },
              whiteSpace: "nowrap",
              textDecoration: "none",
              color: "#fff",
              textAlign: 'center',
              [theme.breakpoints.up('md')]: {
                margin: "0",
                marginRight: "auto"
              }
            }}
          >
            Girija Kalyana
          </Typography>

          {/* Desktop Menu */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              flexGrow: 1,
              justifyContent: "center",
              marginLeft: "20px"
            }}
          >
            {menuItems.map((item) => {
              // Get the current path (assuming you're using React Router)
              const currentPath = window.location.pathname;
              // Check if this item is active
              const isActive = currentPath === item.path;

              return (
                <Button
                  key={item.text}
                  component={Link}
                  to={item.path}
                  sx={{
                    color: "#fff",
                    fontWeight: 600,
                    fontSize: "1rem",
                    textTransform: "capitalize",
                    margin: "0 8px",
                    position: "relative",
                    "&:hover": {
                      color: "#fff",
                      backgroundColor: "transparent",
                      "&::after": {
                        content: '""',
                        position: "absolute",
                        bottom: "4px",
                        left: "8px",
                        right: "8px",
                        height: "2px",
                        backgroundColor: "#fff",
                        transform: "scaleX(1)",
                        transition: "transform 0.3s ease"
                      }
                    },
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      bottom: "4px",
                      left: "8px",
                      right: "8px",
                      height: "2px",
                      backgroundColor: "#fff",
                      transform: isActive ? "scaleX(1)" : "scaleX(0)",
                      transition: "transform 0.3s ease"
                    }
                  }}
                >
                  {item.text}
                </Button>
              );
            })}
          </Box>

          {/* Auth Buttons */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {isLoggedIn ? (
              <Button
                variant="contained"
                size={isMobile ? "medium" : "large"}
                onClick={handleLogout}
                sx={{
                  backgroundColor: "black",
                  minWidth: "120px",
                  color: "#fff",
                  fontWeight: 700,
                  height: { xs: "36px", md: "42px" },
                  textTransform: "capitalize",
                  display: { xs: "none", sm: "inline-flex" },
                  "&:hover": {
                    backgroundColor: "#333333",
                  },
                }}
              >
                Logout
              </Button>
            ) : (
              <>
                <Button
                  variant="contained"
                  size={isMobile ? "medium" : "large"}
                  onClick={handleOpen}
                  sx={{
                    backgroundColor: "#FFFF",
                    minWidth: "120px",
                    color: "#000",
                    fontWeight: 700,
                    height: { xs: "36px", md: "42px" },
                    textTransform: "capitalize",
                    display: { xs: "none", sm: "inline-flex" },
                    "&:hover": {
                      backgroundColor: "#eee",
                    },
                  }}
                >
                  Login
                </Button>
              </>
            )}
          </Box>
        </div>
      </div>

      {/* Mobile Menu Drawer — Luxury Temple Modern Theme */}
      <Drawer
        anchor="left"
        open={mobileMenuOpen}
        onClose={toggleMobileMenu}
        PaperProps={{
          sx: {
            width: "300px",
            background: "linear-gradient(180deg, #420000 0%, #680000 45%, #350000 100%)",
            color: "#ffffff",
            boxShadow: "8px 0 32px rgba(0, 0, 0, 0.4)",
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        <Box sx={{ p: 2.5, display: "flex", flexDirection: "column", height: "100%" }}>
          {/* Header with Emblem */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              pb: 2,
              borderBottom: "1px solid rgba(212, 175, 55, 0.25)",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #D4AF37 0%, #AA7C11 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
                }}
              >
                <Favorite sx={{ color: "#420000", fontSize: 22 }} />
              </Box>
              <Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    fontSize: "1.2rem",
                    color: "#FFF8E7",
                    letterSpacing: "0.5px",
                    lineHeight: 1.1,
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
                  }}
                >
                  Sacred Matrimonial Portal
                </Typography>
              </Box>
            </Box>
            <IconButton
              onClick={toggleMobileMenu}
              sx={{
                color: "#D4AF37",
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.16)" },
              }}
            >
              <CloseIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Box>

          {/* Navigation Links with Icons */}
          <List sx={{ py: 1.5 }}>
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <ListItem key={item.text} disablePadding sx={{ my: 0.5 }}>
                  <Button
                    component={Link}
                    to={item.path}
                    onClick={toggleMobileMenu}
                    fullWidth
                    startIcon={
                      <Box
                        sx={{
                          color: isActive ? "#D4AF37" : "rgba(255, 255, 255, 0.75)",
                          display: "flex",
                          mr: 0.5,
                        }}
                      >
                        {item.icon}
                      </Box>
                    }
                    sx={{
                      justifyContent: "flex-start",
                      px: 2,
                      py: 1,
                      borderRadius: "12px",
                      backgroundColor: isActive
                        ? "rgba(212, 175, 55, 0.18)"
                        : "transparent",
                      borderLeft: isActive
                        ? "4px solid #D4AF37"
                        : "4px solid transparent",
                      color: isActive ? "#FFF8E7" : "rgba(255, 255, 255, 0.88)",
                      fontWeight: isActive ? 700 : 500,
                      fontSize: "0.95rem",
                      textTransform: "none",
                      letterSpacing: "0.2px",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        backgroundColor: "rgba(255, 255, 255, 0.1)",
                        color: "#ffffff",
                      },
                    }}
                  >
                    {item.text}
                  </Button>
                </ListItem>
              );
            })}
          </List>

          {/* Action CTAs in Drawer */}
          <Box sx={{ pt: 2, mt: 1, borderTop: "1px solid rgba(255, 255, 255, 0.12)" }}>
            {isLoggedIn ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                <Button
                  variant="contained"
                  fullWidth
                  component={Link}
                  to="/user/userDashboard"
                  onClick={toggleMobileMenu}
                  sx={{
                    background: "linear-gradient(135deg, #D4AF37 0%, #F5E07B 50%, #B38F26 100%)",
                    color: "#3B0000",
                    fontWeight: 700,
                    height: "46px",
                    borderRadius: "24px",
                    textTransform: "none",
                    fontSize: "0.95rem",
                    boxShadow: "0 4px 16px rgba(212, 175, 55, 0.35)",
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
                  onClick={() => {
                    handleLogout();
                    toggleMobileMenu();
                  }}
                  sx={{
                    borderColor: "rgba(255, 255, 255, 0.3)",
                    color: "#ffffff",
                    fontWeight: 600,
                    height: "42px",
                    borderRadius: "24px",
                    textTransform: "none",
                    "&:hover": {
                      borderColor: "#D4AF37",
                      backgroundColor: "rgba(255, 255, 255, 0.08)",
                    },
                  }}
                >
                  Logout
                </Button>
              </Box>
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                {/* Modern Gold Login Button */}
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => {
                    handleOpen();
                    toggleMobileMenu();
                  }}
                  sx={{
                    background: "linear-gradient(135deg, #D4AF37 0%, #F5E07B 50%, #B38F26 100%)",
                    color: "#3B0000",
                    fontWeight: 800,
                    height: "46px",
                    borderRadius: "24px",
                    textTransform: "none",
                    fontSize: "1rem",
                    letterSpacing: "0.3px",
                    boxShadow: "0 6px 20px rgba(212, 175, 55, 0.4)",
                    "&:hover": {
                      background: "linear-gradient(135deg, #F5E07B 0%, #D4AF37 100%)",
                    },
                  }}
                >
                  Member Login
                </Button>
              </Box>
            )}

            {/* Trust Footer inside Drawer */}
            <Box
              sx={{
                mt: 2,
                p: 1.5,
                borderRadius: "12px",
                backgroundColor: "rgba(0, 0, 0, 0.2)",
                border: "1px solid rgba(212, 175, 55, 0.2)",
                textAlign: "center",
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: "#D4AF37",
                  fontWeight: 700,
                  display: "block",
                  fontSize: "0.75rem",
                  letterSpacing: "0.5px",
                }}
              >
                100% VERIFIED PROFILES
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: "rgba(255, 255, 255, 0.65)", fontSize: "0.7rem" }}
              >
                Need assistance? Call: +91 99000 00000
              </Typography>
            </Box>
          </Box>
        </Box>
      </Drawer>

      {/* Login Dialog — Premium Redesign */}
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "16px",
            overflow: "hidden",
            boxShadow: "0 20px 60px rgba(128,0,0,0.25)",
          }
        }}
      >
        {/* Gradient Header */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #800000 0%, #991B1B 100%)",
            py: 3.5,
            px: 3,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 1,
            position: "relative",
          }}
        >
          <IconButton
            onClick={handleClose}
            sx={{ position: "absolute", top: 8, right: 8, color: "rgba(255,255,255,0.7)" }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
          <Box
            sx={{
              width: 56, height: 56, borderRadius: "50%",
              background: "rgba(255,255,255,0.15)",
              backdropFilter: "blur(8px)",
              display: "flex", alignItems: "center", justifyContent: "center",
              mb: 0.5,
            }}
          >
            <Favorite sx={{ color: "#fff", fontSize: 20 }} />
          </Box>
          {/* <Typography variant="h5" sx={{ color: "#fff", fontWeight: 700, letterSpacing: 0.5 }}>
            Welcome Back
          </Typography> */}
          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.8)",fontSize:"1rem" }}>
            Sign in to your Girija Kalyana account
          </Typography>
        </Box>

        <DialogContent sx={{ px: 3, pt: 3, pb: 1 }}>
          <Box
            component="form"
            id="login-form"
            onSubmit={handleLogin}
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
          >
            <TextField
              fullWidth
              label="Email Address"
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
                    <Email sx={{ color: "#800000", fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "10px",
                  "&:hover fieldset": { borderColor: "#800000" },
                  "&.Mui-focused fieldset": {
                    borderColor: "#800000",
                    boxShadow: "0 0 0 3px rgba(128,0,0,0.1)",
                  },
                },
                "& label.Mui-focused": { color: "#800000" },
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
                    <Lock sx={{ color: "#800000", fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowLoginPassword(!showLoginPassword)} edge="end" size="small">
                      {showLoginPassword
                        ? <VisibilityOff sx={{ fontSize: 20, color: "#999" }} />
                        : <Visibility sx={{ fontSize: 20, color: "#999" }} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "10px",
                  "&:hover fieldset": { borderColor: "#800000" },
                  "&.Mui-focused fieldset": {
                    borderColor: "#800000",
                    boxShadow: "0 0 0 3px rgba(128,0,0,0.1)",
                  },
                },
                "& label.Mui-focused": { color: "#800000" },
              }}
            />
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 0.5 }}>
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
                      color: "#800000",
                      "&.Mui-checked": { color: "#800000" },
                      padding: "4px 8px 4px 4px",
                    }}
                  />
                }
                label={<Typography variant="body2" sx={{ color: "#4B5563", fontSize: "0.85rem" }}>Remember me</Typography>}
              />
              <Typography
                variant="body2"
                sx={{
                  cursor: "pointer",
                  color: "#800000",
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

        <DialogActions sx={{ px: 3, pb: 3, flexDirection: "column", gap: 1.5 }}>
          <Button
            variant="contained"
            fullWidth
            type="submit"
            form="login-form"
            onClick={handleLogin}
            disabled={isLoginPending}
            sx={{
              height: "48px",
              borderRadius: "10px",
              fontWeight: 700,
              textTransform: "none",
              fontSize: "1rem",
              background: "linear-gradient(135deg, #800000 0%, #991B1B 100%)",
              boxShadow: "0 4px 15px rgba(128,0,0,0.35)",
              transition: "all 0.3s ease",
              "&:hover": {
                background: "linear-gradient(135deg, #660000 0%, #800000 100%)",
                boxShadow: "0 6px 20px rgba(128,0,0,0.45)",
                transform: "translateY(-1px)",
              },
              "&:disabled": { background: "#ccc" },
            }}
          >
            {isLoginPending ? <CircularProgress size={24} color="inherit" /> : "Sign In"}
          </Button>

          <Typography variant="body2" sx={{ textAlign: "center", color: "text.secondary" }}>
            Don't have an account?{" "}
            <Box
              component="span"
              sx={{
                color: "#800000", cursor: "pointer", fontWeight: 600,
                "&:hover": { textDecoration: "underline" }
              }}
              onClick={() => { handleClose(); navigate("/membership"); }}
            >
              Register here
            </Box>
          </Typography>

          <Typography variant="body2" sx={{ textAlign: "center", color: "#64748B", fontSize: "0.85rem", mt: 0.5 }}>
            Are you a Promoter / Partner?{" "}
            <Box
              component="span"
              sx={{
                color: "#D4AF37", cursor: "pointer", fontWeight: 700,
                "&:hover": { textDecoration: "underline", color: "#B45309" }
              }}
              onClick={() => { handleClose(); navigate("/promoter/login"); }}
            >
              Promoter Login
            </Box>
          </Typography>
        </DialogActions>
      </Dialog>

      {/* Forgot Password Dialog */}
      <Dialog
        open={openForgotPassword}
        onClose={handleCloseForgotPassword}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "16px",
            overflow: "hidden",
            boxShadow: "0 20px 60px rgba(128,0,0,0.25)",
          }
        }}
      >
        {/* Gradient Header */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #800000 0%, #991B1B 100%)",
            py: 3,
            px: 3,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 0.5,
            position: "relative",
          }}
        >
          <IconButton
            onClick={handleCloseForgotPassword}
            sx={{ position: "absolute", top: 8, right: 8, color: "rgba(255,255,255,0.7)" }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
          <Typography variant="h6" sx={{ color: "#fff", fontWeight: 700 }}>
            {otpSent ? "🔑 Reset Password" : "🔒 Forgot Password"}
          </Typography>
          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.8)" }}>
            {otpSent ? "Enter your OTP and new password" : "We'll send an OTP to your email"}
          </Typography>
        </Box>
        <DialogContent>
          <Box
            component="form"
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              paddingTop: "16px",
            }}
          >
            {!otpSent ? (
              <>
                <Typography variant="body2" color="text.secondary">
                  Enter your registered email to receive a password reset OTP.
                </Typography>
                <TextField
                  fullWidth
                  label="Email Address"
                  variant="outlined"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "8px",
                    },
                  }}
                />
              </>
            ) : (
              <>
                <Typography variant="body2" color="text.secondary">
                  Enter the OTP sent to your email and your new password.
                </Typography>
                <TextField
                  fullWidth
                  label="OTP"
                  variant="outlined"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "8px",
                    },
                  }}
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
                        <IconButton
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          edge="end"
                        >
                          {showNewPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "8px",
                    },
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
                        <IconButton
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          edge="end"
                        >
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "8px",
                    },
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
        <DialogActions
          sx={{
            padding: "6px 14px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <Button
            variant="contained"
            fullWidth
            onClick={otpSent ? handleResetPassword : handleSendOtp}
            disabled={isResettingPassword}
            sx={{
              height: "44px",
              borderRadius: "8px",
              fontWeight: 500,
              textTransform: "capitalize",
              fontSize: "1rem",
              backgroundColor: '#800000',
              "&:hover": {
                background: '#660000'
              }
            }}
          >
            {isResettingPassword ? (
              <CircularProgress size={24} color="inherit" />
            ) : otpSent ? (
              "Reset Password"
            ) : (
              "Send OTP"
            )}
          </Button>
          <Button
            variant="outlined"
            fullWidth
            onClick={handleCloseForgotPassword}
            sx={{
              height: "44px",
              mr: 1,
              mb: 2.5,
              borderRadius: "8px",
              fontWeight: 500,
              textTransform: "capitalize",
              fontSize: "1rem",
              "&:hover": {
                background: 'transparent'
              }
            }}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Navbar;
