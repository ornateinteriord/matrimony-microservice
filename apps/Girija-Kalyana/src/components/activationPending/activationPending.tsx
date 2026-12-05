import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Avatar,
  Fade,
  Stack,
  useMediaQuery,
  useTheme,
  Link,
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckCircleOutline, HourglassEmpty, MailOutline } from "@mui/icons-material";
import TokenService from "../token/tokenService";
import OrnamentalDivider from "../UI/OrnamentalDivider";

const ActivationPending = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [isRegistrationSuccess, setIsRegistrationSuccess] = useState(false);

  useEffect(() => {
    const handleBackNavigation = () => {
      TokenService.removeToken();
      window.dispatchEvent(new Event("storage"));
    };
    window.addEventListener("popstate", handleBackNavigation);
    return () => {
      window.removeEventListener("popstate", handleBackNavigation);
    };
  }, []);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const registrationSuccess = searchParams.get("registration_success");
    if (registrationSuccess === "true") {
      setIsRegistrationSuccess(true);
    }
  }, [location.search]);

  const handleLogout = () => {
    TokenService.removeToken();
    window.dispatchEvent(new Event("storage"));
    navigate("/");
  };

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        backgroundColor: "#FAF6F0",
        padding: isMobile ? 2 : 3,
      }}
    >
      <Fade in={true} timeout={500}>
        <Paper
          elevation={0}
          sx={{
            p: isMobile ? 3 : 4,
            borderRadius: "20px",
            border: "1px solid rgba(196, 154, 85, 0.45)",
            boxShadow: "0 16px 40px rgba(84, 32, 48, 0.1)",
            maxWidth: 480,
            width: "100%",
            textAlign: "center",
            background: "#FFFFFF",
            position: "relative",
            overflow: "hidden",
            "&:before": {
              content: '""',
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 4,
              background: "linear-gradient(90deg, #722F43, #C49A55, #722F43)",
            },
          }}
        >
          <Avatar
            sx={{
              width: 60,
              height: 60,
              bgcolor: "#722F43",
              border: "2px solid #C49A55",
              color: "#FAF6F0",
              mb: 2,
              mx: "auto",
            }}
          >
            <HourglassEmpty />
          </Avatar>

          <Typography
            variant="h5"
            gutterBottom
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              color: "#722F43",
              fontSize: isMobile ? "1.35rem" : "1.6rem",
            }}
          >
            {isRegistrationSuccess ? "Registration Successful!" : "Welcome to Girija Kalyana"}
          </Typography>

          <OrnamentalDivider width={170} sx={{ my: 0.75 }} />

          <Typography
            variant="subtitle1"
            gutterBottom
            sx={{
              color: "#77716E",
              mb: 2.5,
              fontSize: isMobile ? "0.9rem" : "1rem",
            }}
          >
            {isRegistrationSuccess
              ? "Your payment request has been received"
              : "Your profile is currently under admin verification"}
          </Typography>

          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              mb: 1.5,
              p: 1.75,
              bgcolor: "#FAF6F0",
              border: "1px solid #E8D8D0",
              borderRadius: "12px",
              textAlign: "left",
            }}
          >
            <CheckCircleOutline sx={{ color: "#722F43", mr: 1.5, mt: 0.25, fontSize: 20 }} />
            <Typography variant="body2" sx={{ color: "#292323", fontSize: "0.86rem", lineHeight: 1.55 }}>
              {isRegistrationSuccess
                ? "Thank you for registering! Your profile and payment submission have been recorded."
                : "Thank you for registering! Our verification team is reviewing your application."}
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              mb: 3,
              p: 1.75,
              bgcolor: "#FAF6F0",
              border: "1px solid #E8D8D0",
              borderRadius: "12px",
              textAlign: "left",
            }}
          >
            <MailOutline sx={{ color: "#C49A55", mr: 1.5, mt: 0.25, fontSize: 20 }} />
            <Typography variant="body2" sx={{ color: "#292323", fontSize: "0.86rem", lineHeight: 1.55 }}>
              {isRegistrationSuccess
                ? "Once payment is verified, your account will be activated by admin (1–2 business days)."
                : "You will receive an activation email once your account is approved (1–2 business days)."}
            </Typography>
          </Box>

          <Stack direction="column" spacing={2}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleLogout}
              sx={{
                borderRadius: "9999px",
                fontWeight: 700,
                minHeight: 46,
                backgroundColor: "#722F43",
                "&:hover": { backgroundColor: "#542030" },
              }}
            >
              Return to Home Page
            </Button>
          </Stack>

          <Typography variant="caption" display="block" sx={{ mt: 2.5, color: "#77716E" }}>
            Need help? Contact{" "}
            <Link
              href="mailto:ornateinteriord@gmail.com?subject=Help%20Request"
              target="_blank"
              rel="noopener noreferrer"
              underline="always"
              sx={{ color: "#722F43", fontWeight: 600 }}
            >
              ornateinteriord@gmail.com
            </Link>
          </Typography>
        </Paper>
      </Fade>
    </Box>
  );
};

export default ActivationPending;
