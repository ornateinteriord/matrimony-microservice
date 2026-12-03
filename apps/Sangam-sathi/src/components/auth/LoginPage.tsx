import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowBack,
  CheckCircleOutline,
  ErrorOutline,
  FavoriteRounded,
  LockOutlined,
  PersonOutline,
  VerifiedUserOutlined,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { toast } from "../../utils/toast";
import { useLoginMutation, useMagicLoginMutation, useResetpassword } from "../api/Auth";
import TokenService from "../token/tokenService";
import { SANGAM_TOKENS } from "../../theme/theme";
import "./LoginPage.scss";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tokenParam = searchParams.get("token") || searchParams.get("t");

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  const [magicError, setMagicError] = useState<string | null>(null);
  const hasTriggeredMagic = useRef(false);

  const { mutate: login, isPending: isLoginPending } = useLoginMutation();
  const { mutate: magicLogin, isPending: isMagicPending } = useMagicLoginMutation();
  const { mutate: resetPassword, isPending: isResetPending } = useResetpassword();

  useEffect(() => {
    const existingToken = TokenService.getToken();
    if (existingToken && !tokenParam) {
      const role = TokenService.getRole()?.toString().toLowerCase();
      if (role === "promoter") {
        navigate("/PromotAdmin", { replace: true });
      } else if (role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/user/userDashboard", { replace: true });
      }
    }
  }, [navigate, tokenParam]);

  useEffect(() => {
    if (tokenParam && !hasTriggeredMagic.current) {
      hasTriggeredMagic.current = true;
      setMagicError(null);

      magicLogin(
        { token: tokenParam.trim() },
        {
          onError: (err: any) => {
            const msg =
              err?.response?.data?.message ||
              "This one-time login link has already been used or has expired. Please log in with your credentials.";
            setMagicError(msg);
          },
        }
      );
    }
  }, [tokenParam, magicLogin]);

  useEffect(() => {
    const saved = localStorage.getItem("sangamRememberedUsername");
    if (saved) {
      setFormData((prev) => ({ ...prev, username: saved }));
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username.trim() || !formData.password) {
      toast.error("Please enter both username and password");
      return;
    }

    if (rememberMe) {
      localStorage.setItem("sangamRememberedUsername", formData.username.trim());
    } else {
      localStorage.removeItem("sangamRememberedUsername");
    }

    login({
      username: formData.username.trim(),
      password: formData.password,
    });
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      toast.error("Please enter your registered username or email");
      return;
    }
    resetPassword(
      { username: forgotEmail.trim() },
      {
        onSuccess: () => {
          setForgotPasswordOpen(false);
          setForgotEmail("");
        },
      }
    );
  };

  return (
    <Box className="user-login-page">
      <Container
        maxWidth="lg"
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          py: { xs: 2.5, md: 4 },
          px: { xs: 2, sm: 3 },
        }}
      >
        <Box sx={{ mb: 2 }}>
          <Button
            component={Link}
            to="/"
            startIcon={<ArrowBack fontSize="small" />}
            sx={{
              color: SANGAM_TOKENS.inkMuted,
              fontWeight: 600,
              textTransform: "none",
              minHeight: 44,
              px: 1.5,
              borderRadius: "10px",
              "&:hover": {
                color: SANGAM_TOKENS.midnightInk,
                backgroundColor: SANGAM_TOKENS.sandSoft,
              },
            }}
          >
            Back to Sangam Sathi
          </Button>
        </Box>

        <Paper
          elevation={0}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "minmax(0, 0.95fr) minmax(0, 1.05fr)" },
            borderRadius: "16px",
            overflow: "hidden",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            boxShadow: "0 18px 44px rgba(11, 25, 44, 0.08)",
            backgroundColor: SANGAM_TOKENS.card,
          }}
        >
          {/* Desktop Left Editorial Showcase */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              flexDirection: "column",
              justifyContent: "space-between",
              p: 4.5,
              background: "linear-gradient(155deg, #0B192C 0%, #162E4D 100%)",
              color: "#FFFFFF",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "4px",
                background: "linear-gradient(90deg, #D4AF37, #B4233C, #D4AF37)",
              }}
            />

            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 4 }}>
                <Box
                  component="img"
                  src="/sangam-logo.png"
                  alt="Sangam Sathi"
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: "10px",
                    objectFit: "cover",
                    border: "1px solid rgba(212, 175, 55, 0.5)",
                  }}
                />
                <Box>
                  <Typography
                    sx={{
                      fontFamily: "'Playfair Display', Georgia, serif",
                      fontSize: "1.35rem",
                      fontWeight: 700,
                      color: "#FFFFFF",
                      lineHeight: 1.1,
                    }}
                  >
                    Sangam Sathi
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      color: SANGAM_TOKENS.champagneGold,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                    }}
                  >
                    Trusted Matrimony
                  </Typography>
                </Box>
              </Box>

              <Typography
                variant="h3"
                sx={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontWeight: 700,
                  fontSize: "2rem",
                  lineHeight: 1.2,
                  color: "#FFFFFF",
                  mb: 1.75,
                }}
              >
                Welcome back to your{" "}
                <Box component="span" sx={{ color: SANGAM_TOKENS.champagneGold }}>
                  family journey
                </Box>
              </Typography>

              <Typography sx={{ color: "#CBD5E1", fontSize: "0.95rem", lineHeight: 1.65, mb: 3.5 }}>
                Pick up right where you left off — review new matches, respond to family interests, and manage your bio-data effortlessly.
              </Typography>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                {[
                  "Photo-verified profiles & compatibility scores",
                  "Swipe deck with instant Undo & Shortlist",
                  "Direct family privacy & contact controls",
                ].map((point) => (
                  <Box key={point} sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                    <CheckCircleOutline sx={{ color: SANGAM_TOKENS.champagneGold, fontSize: 18 }} />
                    <Typography sx={{ fontSize: "0.88rem", color: "#F1F5F9", fontWeight: 500 }}>
                      {point}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>

            <Box
              sx={{
                mt: 4,
                p: 2,
                borderRadius: "12px",
                backgroundColor: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(212, 175, 55, 0.25)",
                display: "flex",
                alignItems: "center",
                gap: 1.25,
              }}
            >
              <VerifiedUserOutlined sx={{ color: SANGAM_TOKENS.champagneGold }} />
              <Typography sx={{ fontSize: "0.82rem", color: "#E2E8F0" }}>
                One-tap assisted links and encrypted credentials supported.
              </Typography>
            </Box>
          </Box>

          {/* Warm Ivory Form Panel */}
          <Box sx={{ p: { xs: 2.5, sm: 4, md: 4.5 } }}>
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: { xs: "flex", md: "none" }, alignItems: "center", gap: 1.25, mb: 2 }}>
                <Box
                  component="img"
                  src="/sangam-logo.png"
                  alt="Sangam Sathi"
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: "8px",
                    objectFit: "cover",
                    border: "1px solid rgba(212, 175, 55, 0.45)",
                  }}
                />
                <Typography
                  sx={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontWeight: 700,
                    fontSize: "1.2rem",
                    color: SANGAM_TOKENS.midnightInk,
                  }}
                >
                  Sangam Sathi
                </Typography>
              </Box>

              <Typography
                component="h1"
                sx={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontWeight: 700,
                  fontSize: { xs: "1.65rem", sm: "1.95rem" },
                  color: SANGAM_TOKENS.inkPrimary,
                  mb: 0.5,
                }}
              >
                {tokenParam && !magicError ? "Instant Sign In" : "Member Sign In"}
              </Typography>
              <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.92rem" }}>
                {tokenParam && !magicError
                  ? "Verifying your secure login link..."
                  : "Enter your email, username, or registration ID to continue."}
              </Typography>
            </Box>

            {/* Scenario 1: Magic Token In Progress */}
            {tokenParam && isMagicPending && (
              <Box
                sx={{
                  py: 5,
                  px: 2,
                  textAlign: "center",
                  borderRadius: "12px",
                  backgroundColor: SANGAM_TOKENS.parchment,
                  border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                }}
              >
                <CircularProgress size={38} sx={{ color: SANGAM_TOKENS.midnightInk, mb: 2 }} />
                <Typography
                  sx={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontWeight: 700,
                    fontSize: "1.2rem",
                    color: SANGAM_TOKENS.inkPrimary,
                    mb: 0.75,
                  }}
                >
                  Signing You In Securely
                </Typography>
                <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.88rem" }}>
                  Verifying your one-time assisted login link. Redirecting to your dashboard...
                </Typography>
              </Box>
            )}

            {/* Scenario 2: Magic Token Failed or Already Used */}
            {magicError && (
              <Alert
                severity="warning"
                icon={<ErrorOutline />}
                sx={{
                  mb: 2.5,
                  borderRadius: "12px",
                  backgroundColor: SANGAM_TOKENS.champagneSoft,
                  color: SANGAM_TOKENS.inkPrimary,
                  border: "1px solid rgba(212, 175, 55, 0.5)",
                }}
              >
                <AlertTitle sx={{ fontWeight: 700 }}>Link Notice</AlertTitle>
                {magicError}
                <Typography variant="body2" sx={{ mt: 0.5, color: SANGAM_TOKENS.inkMuted, fontSize: "0.84rem" }}>
                  Each assisted link can only be used once. Sign in below using your password.
                </Typography>
              </Alert>
            )}

            {/* Scenario 3: Standard Form */}
            {(!tokenParam || magicError) && (
              <Box
                component="form"
                onSubmit={handleManualLogin}
                noValidate
                sx={{ display: "flex", flexDirection: "column", gap: 2.25 }}
              >
                <Box>
                  <Typography
                    component="label"
                    htmlFor="username"
                    sx={{
                      display: "block",
                      fontSize: "0.86rem",
                      fontWeight: 600,
                      color: SANGAM_TOKENS.inkPrimary,
                      mb: 0.75,
                    }}
                  >
                    Username, Email, or Registration No.
                  </Typography>
                  <TextField
                    id="username"
                    name="username"
                    placeholder="e.g. your email or SS1001"
                    fullWidth
                    variant="outlined"
                    value={formData.username}
                    onChange={handleChange}
                    autoComplete="username"
                    disabled={isLoginPending}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutline sx={{ color: SANGAM_TOKENS.inkMuted }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>

                <Box>
                  <Typography
                    component="label"
                    htmlFor="password"
                    sx={{
                      display: "block",
                      fontSize: "0.86rem",
                      fontWeight: 600,
                      color: SANGAM_TOKENS.inkPrimary,
                      mb: 0.75,
                    }}
                  >
                    Password
                  </Typography>
                  <TextField
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    fullWidth
                    variant="outlined"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    disabled={isLoginPending}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlined sx={{ color: SANGAM_TOKENS.inkMuted }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            sx={{ minWidth: 44, minHeight: 44, color: SANGAM_TOKENS.inkMuted }}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1,
                  }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        size="small"
                        sx={{
                          color: SANGAM_TOKENS.inkMuted,
                          "&.Mui-checked": { color: SANGAM_TOKENS.midnightInk },
                        }}
                      />
                    }
                    label={
                      <Typography sx={{ fontSize: "0.86rem", color: SANGAM_TOKENS.inkMuted, fontWeight: 500 }}>
                        Remember Me
                      </Typography>
                    }
                  />
                  <Button
                    type="button"
                    variant="text"
                    onClick={() => setForgotPasswordOpen(true)}
                    sx={{
                      color: SANGAM_TOKENS.sindoorRose,
                      fontSize: "0.86rem",
                      fontWeight: 700,
                      textTransform: "none",
                      minHeight: 40,
                    }}
                  >
                    Forgot Password?
                  </Button>
                </Box>

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={isLoginPending}
                  startIcon={!isLoginPending ? <FavoriteRounded /> : undefined}
                  sx={{
                    minHeight: 48,
                    borderRadius: "12px",
                    backgroundColor: SANGAM_TOKENS.midnightInk,
                    color: "#FFFFFF",
                    fontWeight: 700,
                    fontSize: "1rem",
                    "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
                  }}
                >
                  {isLoginPending ? <CircularProgress size={22} sx={{ color: "#FFFFFF" }} /> : "Sign In"}
                </Button>
              </Box>
            )}

            <Box
              sx={{
                mt: 3,
                pt: 2.5,
                borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                display: "flex",
                flexDirection: "column",
                gap: 0.75,
                textAlign: "center",
              }}
            >
              <Typography sx={{ fontSize: "0.9rem", color: SANGAM_TOKENS.inkMuted }}>
                Don&apos;t have an account?{" "}
                <Link
                  to="/register"
                  style={{ color: SANGAM_TOKENS.sindoorRose, fontWeight: 700, textDecoration: "none" }}
                >
                  Register Free
                </Link>
              </Typography>
              <Typography sx={{ fontSize: "0.86rem", color: SANGAM_TOKENS.inkMuted }}>
                Are you a Promoter / Partner?{" "}
                <Link
                  to="/promoter/login"
                  style={{ color: SANGAM_TOKENS.midnightInk, fontWeight: 700, textDecoration: "none" }}
                >
                  Promoter Login
                </Link>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Container>

      {/* Forgot Password Dialog */}
      <Dialog
        open={forgotPasswordOpen}
        onClose={() => setForgotPasswordOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: SANGAM_TOKENS.card,
            color: SANGAM_TOKENS.inkPrimary,
            borderRadius: "16px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: "'Playfair Display', Georgia, serif",
            color: SANGAM_TOKENS.midnightInk,
            fontWeight: 700,
          }}
        >
          Reset Password
        </DialogTitle>
        <form onSubmit={handleForgotPasswordSubmit}>
          <DialogContent sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: SANGAM_TOKENS.inkMuted, mb: 2 }}>
              Enter your registered username or email to receive password reset instructions.
            </Typography>
            <TextField
              autoFocus
              fullWidth
              placeholder="Username or Email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              disabled={isResetPending}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={() => setForgotPasswordOpen(false)}
              variant="outlined"
              sx={{ borderColor: SANGAM_TOKENS.sandBorder, color: SANGAM_TOKENS.inkPrimary }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isResetPending}
              sx={{
                backgroundColor: SANGAM_TOKENS.midnightInk,
                color: "#FFFFFF",
                fontWeight: 700,
              }}
            >
              {isResetPending ? <CircularProgress size={20} sx={{ color: "#FFFFFF" }} /> : "Send Reset Link"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default LoginPage;
