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
  ListItemText,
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
import { Visibility, VisibilityOff } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useLoginMutation, useResetpassword } from "../api/Auth";
import useAuth from "../hook/UseAuth";
import TokenService from "../token/tokenService";
import { validateLoginIdentifier } from "../../utils/emailValidation";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [openForgotPassword, setOpenForgotPassword] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [forgotPasswordError, setForgotPasswordError] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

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
    const trimmedUsername = (loginData.username || "").trim();
    if (!trimmedUsername || !loginData.password) {
      toast.error("Both username and password are required");
      return;
    }
    const emailErr = validateLoginIdentifier(trimmedUsername);
    if (emailErr) {
      toast.error(emailErr);
      return;
    }
    login({ ...loginData, username: trimmedUsername }, {
      onSuccess: (response) => {
        if (response?.success) {
          if (rememberMe) {
            localStorage.setItem("rememberedUser", loginData.username);
            localStorage.setItem("rememberedPass", loginData.username); // User requested 'remind pass'
            // NOTE: Usually we store a token or hashed pass, but for 'Proper' pre-fill:
            localStorage.setItem("rememberedPassVal", loginData.password);
          } else {
            localStorage.removeItem("rememberedUser");
            localStorage.removeItem("rememberedPassVal");
          }
          handleClose();
        }
      }
    });
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  useEffect(() => {
    if (openDialog) {
      setOpen(true);
    }
    const savedUser = localStorage.getItem("rememberedUser");
    const savedPass = localStorage.getItem("rememberedPassVal");
    if (savedUser) {
      // Guard against corrupted JSON stored in localStorage
      let cleanUser = savedUser;
      try {
        const parsed = JSON.parse(savedUser);
        // If it parsed as an object/JSON — it's corrupted, clear it
        if (typeof parsed === "object" && parsed !== null) {
          localStorage.removeItem("rememberedUser");
          localStorage.removeItem("rememberedPassVal");
          localStorage.removeItem("rememberedPass");
          cleanUser = null;
        }
      } catch (e) {
        // Normal plain string — safe to use
      }
      if (cleanUser) {
        setLoginData((prev) => ({
          ...prev,
          username: cleanUser,
          password: savedPass || ""
        }));
        setRememberMe(true);
      }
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
    { text: "Home", path: "/home" },
    // { text: "Service", path: "/service" },
    // { text: "About Us", path: "/about" },
    // { text: "Privacy Policy", path: "/privacy-policy" },
    { text: "Contact Us", path: "/contact" },
  ];

  const handleLogout = () => {
    navigate("/home");
    TokenService.removeToken();
    window.dispatchEvent(new Event("storage"));
  };

  const handleSendOtp = () => {
    const trimmedEmail = (email || "").trim();
    if (!trimmedEmail) {
      setForgotPasswordError("Email is required");
      return;
    }
    const forgotErr = validateLoginIdentifier(trimmedEmail);
    if (forgotErr) {
      setForgotPasswordError(forgotErr);
      return;
    }
    setForgotPasswordError("");

    resetPassword({ email: trimmedEmail }, {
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
      email,
      otp,
      password: newPassword,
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
              display: 'flex',
              alignItems: 'center',
              marginRight: 'auto'
            }}
          >
            <img src="/ShreeLogo.png" alt="Shreeganda Matrimony" style={{ height: "68px", width: "auto", borderRadius: '8px', objectFit: 'contain', display: 'block', transform: 'scale(1.2)', transformOrigin: 'left center' }} />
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
          <Box sx={{ display: { xs: "none", sm: "flex" }, alignItems: "center", gap: 2 }}>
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
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <Drawer
        anchor="left"
        open={mobileMenuOpen}
        onClose={toggleMobileMenu}
        sx={{
          "& .MuiDrawer-paper": {
            width: "280px",
            background: '#7c2d12',
            color: "#fff",
          },
        }}
      >
        <Box sx={{ padding: "20px" }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "20px",
              paddingBottom: "10px",
              borderBottom: "1px solid rgba(255, 255, 255, 0.2)",
            }}
          >
            <Typography
              variant="h6"
              component="div"
              sx={{ fontWeight: "bold", fontSize: "1.3rem", display: 'flex', alignItems: 'center' }}
            >
              <img src="/ShreeLogo.png" alt="Shreeganda Matrimony" style={{ height: "55px", width: "auto", borderRadius: '6px', objectFit: 'contain', display: 'block', transform: 'scale(1.15)', transformOrigin: 'left center' }} />
            </Typography>
            <IconButton onClick={toggleMobileMenu} sx={{ color: "#fff" }}>
              <CloseIcon />
            </IconButton>
          </Box>

          <List sx={{ padding: 0 }}>
            {menuItems.map((item) => (
              <ListItem
                key={item.text}
                onClick={toggleMobileMenu}
                sx={{
                  padding: "8px 16px",
                  "&:hover": {
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                  },
                }}
              >
                <Link
                  className="link mobile-link"
                  to={item.path}
                  style={{
                    width: "100%",
                    textDecoration: "none",
                    color: "#fff",
                  }}
                >
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{ fontWeight: 500 }}
                  />
                </Link>
              </ListItem>
            ))}
          </List>

          <Box sx={{ padding: "16px", marginTop: "auto" }}>
            {isLoggedIn ? (
              <Button
                variant="contained"
                fullWidth
                onClick={() => {
                  handleLogout();
                  toggleMobileMenu();
                }}
                sx={{
                  backgroundColor: "#fff",
                  color: "#000",
                  fontWeight: 700,
                  height: "42px",
                  textTransform: "capitalize",
                  "&:hover": {
                    backgroundColor: "#eee",
                  },
                }}
              >
                Logout
              </Button>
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
                    backgroundColor: "#fff",
                    color: "#000",
                    fontWeight: 700,
                    height: "42px",
                    textTransform: "capitalize",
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
            borderRadius: "12px",
            padding: { xs: "0px", sm: "10px" },
          }
        }}
      >
        <DialogTitle
          sx={{
            textAlign: "center",
            fontWeight: "bold",
            fontSize: "1.5rem",
            paddingBottom: "0px",
          }}
        >
          Login
        </DialogTitle>
        <DialogContent>
          <Box
            component="form"
            onSubmit={handleLogin}
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,

            }}
          >
            <TextField
              fullWidth
              placeholder="Enter Email"
              name="username"
              value={loginData.username}
              onChange={handleChangeLogin}
              variant="outlined"
              required
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "5px",
                },
                mb: 1
              }}
            />
            <TextField
              fullWidth
              placeholder="Password"
              name="password"
              value={loginData.password}
              onChange={handleChangeLogin}
              type="password"
              variant="outlined"
              required
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "5px",
                },
              }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    sx={{
                      color: "#7c2d12",
                      "&.Mui-checked": {
                        color: "#7c2d12",
                      },
                    }}
                  />
                }
                label={
                  <Typography variant="body2" sx={{ color: "#7c2d12", userSelect: 'none' }}>
                    Remember Me
                  </Typography>
                }
              />
              <Typography
                variant="body2"
                sx={{
                  color: "#7c2d12",
                  cursor: "pointer",
                  fontWeight: 500,
                  "&:hover": {
                    textDecoration: "underline",
                  },
                }}
                onClick={handleOpenForgotPassword}
              >
                Forgot Password?
              </Typography>
            </Box>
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
            type="submit"
            onClick={handleLogin}
            disabled={isLoginPending}
            sx={{
              height: "44px",
              borderRadius: "8px",
              fontWeight: "bold",
              textTransform: "capitalize",
              fontSize: "1rem",
              backgroundColor: "#7c2d12",
              "&:hover": {
                backgroundColor: "#991b1b",
              }
            }}
          >
            {isLoginPending ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              "Login"
            )}
          </Button>
          <Typography
            variant="body2"
            sx={{
              textAlign: "center",
              color: "#7c2d12",
            }}
          >
            Don't have an account?{" "}
            <span
              style={{
                color: "#7c2d12",
                cursor: "pointer",
                fontWeight: "bold",
              }}
              onClick={() => {
                handleClose();
                navigate('/register');
              }}
            >
              Register
            </span>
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
                <Typography variant="body2" color="rgba(0, 0, 0, 0.6)">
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
                <Typography variant="body2" color="rgba(0, 0, 0, 0.6)">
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
              backgroundColor: "#7c2d12",
              "&:hover": {
                backgroundColor: "#991b1b",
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
              color: "#7c2d12",
              borderColor: "#7c2d12",
              "&:hover": {
                borderColor: "#991b1b",
                backgroundColor: "#fef3c7",
                color: "#7c2d12",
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