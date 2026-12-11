import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  IconButton,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  PersonOutline,
  LockOutlined,
  ArrowBack,
  HowToRegOutlined,
  VerifiedUserOutlined,
} from "@mui/icons-material";
import { toast } from "../../../utils/toast";
import { validateLoginIdentifier } from "../../../utils/emailValidation";
import { useLoginMutation } from "../../api/Auth";
import TokenService from "../../token/tokenService";
import "./PromoterAuth.scss";

const PromoterLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const { mutate: login, isPending } = useLoginMutation();

  useEffect(() => {
    // If already logged in as promoter, redirect to dashboard
    const role = TokenService.getRole()?.toString().toLowerCase();
    if (TokenService.getToken() && role === "promoter") {
      navigate("/PromotAdmin", { replace: true });
    }

    const savedUser = localStorage.getItem("sangam_promoter_username");
    if (savedUser) {
      setFormData((prev) => ({ ...prev, username: savedUser }));
      setRememberMe(true);
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedUsername = formData.username.trim();
    if (!trimmedUsername || !formData.password) {
      toast.error("Please enter both Username/ID and Password");
      return;
    }

    const emailErr = validateLoginIdentifier(trimmedUsername);
    if (emailErr) {
      toast.error(emailErr);
      return;
    }

    if (rememberMe) {
      localStorage.setItem("sangam_promoter_username", trimmedUsername);
    } else {
      localStorage.removeItem("sangam_promoter_username");
    }

    login({
      username: trimmedUsername,
      password: formData.password,
    });
  };

  return (
    <div className="promoter-auth-page">
      <div className="promoter-auth-container">
        {/* Back Link */}
        <Link to="/" className="promoter-back-link">
          <ArrowBack fontSize="small" /> Back to Girija Kalyana
        </Link>

        <div className="promoter-login-split">
          <div className="promoter-heritage-panel">
            <div>
              <Box
                component="img"
                src="/girija-logo.png"
                alt="Girija Kalyana"
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: "12px",
                  objectFit: "cover",
                  border: "1.5px solid rgba(212, 175, 55, 0.65)",
                  mb: 2.5,
                }}
              />
              <div className="heritage-eyebrow">Girija Kalyana Partner Network</div>
              <h2 className="heritage-title">Trusted Matchmaking Partners</h2>
              <p className="heritage-copy">
                Onboard prospective families, assist member registrations, and verify community profiles from one unified desk.
              </p>
            </div>
            <div className="heritage-points">
              <span>• Generate single-use assisted member login links</span>
              <span>• Track all pending and active member referrals</span>
              <span>• Review and approve referred profile photos</span>
            </div>
          </div>

          {/* Card */}
          <div className="promoter-auth-card">
            {/* Header */}
            <div className="promoter-auth-header">
              <div className="brand-badge">
                <VerifiedUserOutlined fontSize="small" />
                <span>Partner Network</span>
              </div>
              <h1 className="auth-title">Promoter Sign In</h1>
              <p className="auth-subtitle">
                Sign in to manage referrals, verify member photos, and grow your community network.
              </p>
            </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="promoter-auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="username">Username, Email, or Promoter ID</label>
              <TextField
                id="username"
                name="username"
                placeholder="e.g. ABCD1234 or your username"
                fullWidth
                variant="outlined"
                value={formData.username}
                onChange={handleChange}
                autoComplete="username"
                disabled={isPending}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutline className="input-icon" />
                    </InputAdornment>
                  ),
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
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
                disabled={isPending}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined className="input-icon" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        aria-label="toggle password visibility"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </div>

            <div className="form-row-between">
              <FormControlLabel
                control={
                  <Checkbox
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    size="small"
                    color="primary"
                  />
                }
                label={<span className="checkbox-label">Remember me</span>}
              />
            </div>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={isPending}
              className="submit-btn"
            >
              {isPending ? (
                <>
                  <CircularProgress size={22} color="inherit" sx={{ mr: 1.5 }} />
                  Signing In...
                </>
              ) : (
                "Sign In to Promoter Dashboard"
              )}
            </Button>
          </form>

          {/* Switch to Registration */}
          <div className="promoter-auth-footer">
            <p>
              Don't have a Promoter account?{" "}
              <Link to="/promoter/register" className="switch-link">
                <HowToRegOutlined fontSize="small" sx={{ mr: 0.5, verticalAlign: "middle" }} />
                Create New Promoter Account
              </Link>
            </p>
          </div>
          </div>
        </div>

        {/* Safe Help Info */}
        <div className="promoter-help-footer">
          <span>Need help or having issues logging in? Contact support at ornateinteriord@gmail.com</span>
        </div>
      </div>
    </div>
  );
};

export default PromoterLogin;

