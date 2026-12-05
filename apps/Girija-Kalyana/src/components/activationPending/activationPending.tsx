import {
  Avatar,
  Box,
  Button,
  Fade,
  Link,
  Paper,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import {
  CheckCircleOutline,
  HourglassEmpty,
  MailOutline,
  Upgrade,
} from "@mui/icons-material";
import TokenService from "../token/tokenService";
import MembershipDialog from "../Userprofile/MembershipDailog/MembershipDailog";
import PaymentSuccessScanner from "../common/PaymentSuccessScanner";
import { useEffect, useState } from "react";
import { SANGAM_TOKENS } from "../../theme/theme";

const ActivationPending = () => {
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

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

  const handleLogout = () => {
    TokenService.removeToken();
    window.dispatchEvent(new Event("storage"));
    navigate("/");
  };

  const role = TokenService.getRole();

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100dvh",
        backgroundColor: SANGAM_TOKENS.parchment,
        padding: isMobile ? 2 : 3,
      }}
    >
      <Fade in={true} timeout={400}>
        <Paper
          elevation={0}
          sx={{
            p: isMobile ? 2.5 : 3.5,
            borderRadius: "16px",
            maxWidth: 460,
            width: "100%",
            textAlign: "center",
            background: SANGAM_TOKENS.card,
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            boxShadow: "0 12px 32px rgba(136, 19, 55, 0.08)",
            position: "relative",
            overflow: "hidden",
            "&:before": {
              content: '""',
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 4,
              background: "linear-gradient(90deg, #881337, #D4AF37)",
            },
          }}
        >
          <Avatar
            sx={{
              width: 56,
              height: 56,
              bgcolor: SANGAM_TOKENS.midnightInk,
              color: SANGAM_TOKENS.champagneGold,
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
              color: SANGAM_TOKENS.inkPrimary,
            }}
          >
            Welcome to Girija Kalyana
          </Typography>

          <OrnamentalDivider width={170} sx={{ my: 0.75 }} />

          <Typography
            variant="subtitle1"
            gutterBottom
            sx={{ color: SANGAM_TOKENS.inkMuted, mb: 2, fontSize: "0.95rem" }}
          >
            Your account is under verification
          </Typography>

          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              mb: 1.5,
              p: 1.5,
              bgcolor: SANGAM_TOKENS.parchment,
              border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
              borderRadius: "12px",
              textAlign: "left",
            }}
          >
            <CheckCircleOutline
              sx={{ mr: 1.5, mt: 0.25, fontSize: 20, color: SANGAM_TOKENS.tulsiJade }}
            />
            <Typography variant="body2" sx={{ fontSize: "0.86rem" }}>
              Thank you for registering! We&apos;re reviewing your application details.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              mb: 3,
              p: 1.5,
              bgcolor: SANGAM_TOKENS.parchment,
              border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
              borderRadius: "12px",
              textAlign: "left",
            }}
          >
            <MailOutline
              sx={{ mr: 1.5, mt: 0.25, fontSize: 20, color: SANGAM_TOKENS.midnightInk }}
            />
            <Typography variant="body2" sx={{ fontSize: "0.86rem" }}>
              You&apos;ll receive an email once your account is activated (1–2 business days).
            </Typography>
          </Box>

          <Stack direction="column" spacing={1.5}>
            {role === "FreeUser" && (
              <Button
                fullWidth
                variant="contained"
                startIcon={<Upgrade />}
                onClick={() => setOpen(true)}
                sx={{
                  borderRadius: "10px",
                  fontWeight: 700,
                  backgroundColor: SANGAM_TOKENS.champagneGold,
                  color: SANGAM_TOKENS.inkPrimary,
                  "&:hover": { backgroundColor: "#C49B26" },
                }}
              >
                Explore Membership Plans
              </Button>
            )}

            <Button
              fullWidth
              variant="contained"
              onClick={handleLogout}
              sx={{
                borderRadius: "10px",
                fontWeight: 600,
                backgroundColor: SANGAM_TOKENS.midnightInk,
                "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
              }}
            >
              Return to Home Page
            </Button>
          </Stack>

          <Typography
            variant="caption"
            display="block"
            sx={{ mt: 2, color: SANGAM_TOKENS.inkMuted, fontSize: "0.75rem" }}
          >
            Need help? Contact{" "}
            <Link
              href="mailto:ornateinteriord@gmail.com?subject=Help%20Request"
              target="_blank"
              rel="noopener noreferrer"
              underline="always"
              sx={{ color: SANGAM_TOKENS.sindoorRose, fontWeight: 600 }}
            >
              ornateinteriord@gmail.com
            </Link>
          </Typography>
        </Paper>
      </Fade>

      <MembershipDialog
        open={open}
        onClose={() => setOpen(false)}
        onSelectPlan={(plan: any) => {
          setSelectedPlan(plan);
          setOpen(false);
          setShowScanner(true);
        }}
      />

      <PaymentSuccessScanner
        open={showScanner}
        onClose={() => {
          setShowScanner(false);
          setSelectedPlan(null);
        }}
        userType={selectedPlan?.name || "PREMIUM MEMBERSHIP"}
        amount={selectedPlan?.finalAmount ?? selectedPlan?.baseAmount}
        buttonText="Submit"
      />
    </Box>
  );
};

export default ActivationPending;
