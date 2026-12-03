import React, { useEffect, useState } from "react";
import "./Navbar.scss";
import {
  Button,
  Dialog,
  TextField,
  Typography,
  Box,
  CircularProgress,
  IconButton,
  Drawer,
  List,
  ListItem,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  useMediaQuery,
  useTheme,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import {
  Visibility,
  VisibilityOff,
  EmailOutlined,
  LockOutlined,
  FavoriteRounded,
  HomeOutlined,
  HandshakeOutlined,
  InfoOutlined,
  PolicyOutlined,
  ContactMailOutlined,
  LoginRounded,
  LogoutRounded,
  PersonAddAlt1Rounded,
  DashboardRounded,
} from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "../../utils/toast";
import { SANGAM_TOKENS } from "../../theme/theme";
import { useLoginMutation, useResetpassword } from "../api/Auth";
import useAuth from "../hook/UseAuth";
import TokenService from "../token/tokenService";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [openForgotPassword, setOpenForgotPassword] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginData, setLoginData] = useState(() => {
    const savedUsername = localStorage.getItem("sangamRememberedUsername");
    const savedPassword = localStorage.getItem("sangamRememberedPassword");
    return {
      username: savedUsername || "",
      password: savedPassword || "",
    };
  });
  const [rememberMe, setRememberMe] = useState(() => {
    return localStorage.getItem("sangamRememberMe") === "true";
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
  const { mutate: resetPassword, isPending: isResettingPassword } = useResetpassword();

  const handleLogin = (e) => {
    e.preventDefault();
    if (!loginData.username || !loginData.password) {
      toast.error("Both username and password are required");
      return;
    }
    if (rememberMe) {
      localStorage.setItem("sangamRememberedUsername", loginData.username);
      localStorage.setItem("sangamRememberedPassword", loginData.password);
      localStorage.setItem("sangamRememberMe", "true");
    } else {
      localStorage.removeItem("sangamRememberedUsername");
      localStorage.removeItem("sangamRememberedPassword");
      localStorage.removeItem("sangamRememberMe");
    }
    login(loginData);
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  useEffect(() => {
    if (openDialog) {
      setOpen(true);
    }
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

  const handleSendOtp = () => {
    if (!email) {
      setForgotPasswordError("Email is required");
      return;
    }
    setForgotPasswordError("");

    resetPassword({ username: email, projectName: 'Sangamsathi' }, {
      onSuccess: (response) => {
        if (response.success) {
          setOtpSent(true);
          toast.success("OTP sent successfully");
        }
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || "Failed to send OTP");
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
      newPassword: newPassword,
      projectName: 'Sangamsathi',
    }, {
      onSuccess: () => {
        toast.success("Password reset successfully");
        handleCloseForgotPassword();
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message || "Failed to reset password");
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
              src="/sangam-logo.png"
              alt="Sangam Sathi"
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
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 700,
                fontSize: { xs: "1.22rem", sm: "1.35rem", md: "1.48rem" },
                whiteSpace: "nowrap",
                color: "#fff",
                letterSpacing: "0.01em",
              }}
            >
              Sangam Sathi
            </Typography>
          </Link>

          {/* Desktop Menu */}
          <Box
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
                  onClick={handleOpen}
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
      </div>

      {/* Mobile Menu Drawer */}
      <Drawer
        anchor="left"
        open={mobileMenuOpen}
        onClose={toggleMobileMenu}
        sx={{
          "& .MuiDrawer-paper": {
            width: "295px",
            maxWidth: "85vw",
            background: "linear-gradient(180deg, #0B192C 0%, #0F172A 55%, #07101E 100%)",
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
                src="/sangam-logo.png"
                alt="Sangam Sathi"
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
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontWeight: 700,
                    fontSize: "1.18rem",
                    color: "#FFFFFF",
                    letterSpacing: "0.01em",
                    lineHeight: 1.15,
                  }}
                >
                  Sangam Sathi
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
                color: "#D4AF37",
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
                <ListItem key={item.text} disablePadding sx={{ my: 0.5 }}>
                  <Button
                    component={Link}
                    to={item.path}
                    onClick={toggleMobileMenu}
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
                      textTransform: "none",
                      letterSpacing: "0.2px",
                      transition: "all 0.2s ease",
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
                    color: "#0B192C",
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
                  startIcon={<LoginRounded />}
                  onClick={() => {
                    toggleMobileMenu();
                    handleOpen();
                  }}
                  sx={{
                    background: "linear-gradient(135deg, #D4AF37 0%, #F5E07B 50%, #B38F26 100%)",
                    color: "#0B192C",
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

      {/* Login Dialog */}
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "16px",
            overflow: "hidden",
            boxShadow: "0 24px 60px rgba(11,25,44,0.3)",
            padding: "0px",
          }
        }}
      >
        {/* Gradient Header */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #0B192C 0%, #1A365D 100%)",
            pt: 4,
            pb: 3,
            px: 3,
            textAlign: "center",
            position: "relative",
          }}
        >
          <IconButton
            onClick={handleClose}
            size="small"
            sx={{
              position: "absolute",
              top: 12,
              right: 12,
              color: "rgba(255,255,255,0.7)",
              "&:hover": { color: "#fff", background: "rgba(255,255,255,0.15)" },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
          <Box
            component="img"
            src="/sangam-logo.png"
            alt="Sangam Sathi"
            sx={{
              width: 56,
              height: 56,
              borderRadius: "12px",
              objectFit: "cover",
              mx: "auto",
              mb: 1.25,
              border: "1.5px solid rgba(212, 175, 55, 0.55)",
              display: "block",
            }}
          />
          <Typography
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: "1.35rem",
            }}
          >
            Welcome Back
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.78)", fontSize: "0.9rem", mt: 0.4 }}>
            Sign in to your Sangam Sathi account
          </Typography>
        </Box>

        {/* Form Body */}
        <DialogContent sx={{ px: 3, pt: 3, pb: 1 }}>
          <Box
            component="form"
            onSubmit={handleLogin}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleLogin(e);
              }
            }}
            sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}
          >
            <TextField
              fullWidth
              label="Email Address"
              name="username"
              value={loginData.username}
              onChange={handleChangeLogin}
              variant="outlined"
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlined sx={{ color: "#0B192C", fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "10px",
                  "&:hover fieldset": { borderColor: "#0B192C" },
                  "&.Mui-focused fieldset": {
                    borderColor: "#0B192C",
                    boxShadow: "0 0 0 3px rgba(11,25,44,0.12)",
                  },
                },
                "& label.Mui-focused": { color: "#0B192C" },
              }}
            />
            <TextField
              fullWidth
              label="Password"
              name="password"
              value={loginData.password}
              onChange={handleChangeLogin}
              type={showLoginPassword ? "text" : "password"}
              variant="outlined"
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlined sx={{ color: "#0B192C", fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      edge="end"
                      size="small"
                    >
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
                  "&:hover fieldset": { borderColor: "#0B192C" },
                  "&.Mui-focused fieldset": {
                    borderColor: "#0B192C",
                    boxShadow: "0 0 0 3px rgba(11,25,44,0.12)",
                  },
                },
                "& label.Mui-focused": { color: "#0B192C" },
              }}
            />
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: -1 }}>
              <FormControlLabel
                control={
                  <Checkbox 
                    checked={rememberMe} 
                    onChange={(e) => setRememberMe(e.target.checked)} 
                    sx={{ color: "#0B192C", '&.Mui-checked': { color: "#0B192C" }, padding: "4px" }}
                  />
                }
                label={<Typography variant="body2" sx={{ color: "#333", fontWeight: 500, fontSize: "0.82rem" }}>Remember Me</Typography>}
              />
              <Typography
                variant="body2"
                sx={{
                  color: "#0B192C",
                  cursor: "pointer",
                  textAlign: "right",
                  fontWeight: 500,
                  fontSize: "0.82rem",
                  "&:hover": { textDecoration: "underline" },
                }}
                onClick={handleOpenForgotPassword}
              >
                Forgot Password?
              </Typography>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, pt: 1, flexDirection: "column", gap: "14px" }}>
          <Button
            variant="contained"
            fullWidth
            onClick={handleLogin}
            disabled={isLoginPending}
            sx={{
              height: "48px",
              borderRadius: "10px",
              fontWeight: 700,
              textTransform: "none",
              fontSize: "1rem",
              letterSpacing: "0.3px",
              background: "linear-gradient(135deg, #0B192C 0%, #1A365D 100%)",
              boxShadow: "0 4px 14px rgba(11,25,44,0.35)",
              "&:hover": {
                background: "linear-gradient(135deg, #1A365D 0%, #0B192C 100%)",
                boxShadow: "0 6px 20px rgba(11,25,44,0.45)",
                transform: "translateY(-1px)",
              },
              transition: "all 0.25s ease",
            }}
          >
            {isLoginPending ? <CircularProgress size={22} color="inherit" /> : "Login"}
          </Button>

          <Typography variant="body2" sx={{ color: "#666", fontSize: "0.875rem", pb: 1 }}>
            Don't have an account?{" "}
            <Box
              component="span"
              sx={{
                color: "#0B192C",
                cursor: "pointer",
                fontWeight: 700,
                "&:hover": { textDecoration: "underline" },
              }}
              onClick={() => { handleClose(); navigate("/register"); }}
            >
              Register now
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
            borderRadius: "12px",
            padding: { xs: "0px", sm: "10px" },
          }
        }}
      >
        <DialogTitle
          sx={{
            textAlign: "center",
            fontWeight: 500,
            fontSize: "1.5rem",
            paddingBottom: "8px",
          }}
        >
          {otpSent ? "Reset Password" : "Forgot Password"}
        </DialogTitle>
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
            padding: "6px 24px",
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
              backgroundColor: "#0B192C",
              "&:hover": {
                backgroundColor: "#1A365D",
              },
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
              mb: 2.4,
              mr: 1,
              borderRadius: "8px",
              fontWeight: 500,
              textTransform: "capitalize",
              fontSize: "1rem",
              color: "#0B192C",
              borderColor: "#0B192C",
              "&:hover": {
                borderColor: "#1A365D",
                backgroundColor: "#F1F5F9",
                color: "#1A365D",
              },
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