import React, { useState, useEffect } from "react";
import { Box, Paper, Typography, Button, Stack } from "@mui/material";
import { Cookie } from "@mui/icons-material";
import { Link } from "react-router-dom";

export const CookieConsentBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem("cookieConsent");
      if (!consent) {
        setIsVisible(true);
      }
    } catch (e) {
      // LocalStorage access issues
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    try {
      localStorage.setItem("cookieConsent", "accepted");
    } catch (e) {}
    setIsVisible(false);
  };

  const handleDecline = () => {
    try {
      localStorage.setItem("cookieConsent", "declined");
    } catch (e) {}
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <Box
      sx={{
        position: "fixed",
        bottom: { xs: 72, md: 24 }, // Safe spacing above BottomNav on mobile
        left: { xs: 12, md: 24 },
        right: { xs: 12, md: "auto" },
        maxWidth: { xs: "calc(100% - 24px)", md: 460 },
        zIndex: 1400,
      }}
    >
      <Paper
        elevation={8}
        sx={{
          p: 2.5,
          borderRadius: "16px",
          backgroundColor: "#FAF6F0",
          border: "1px solid rgba(196, 154, 85, 0.45)",
          boxShadow: "0 12px 32px rgba(41, 35, 35, 0.16)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 1.5 }}>
          <Cookie sx={{ color: "#C49A55", fontSize: 28, mt: 0.2 }} />
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#722F43" }}>
              Cookie & Data Privacy Notice
            </Typography>
            <Typography variant="body2" sx={{ color: "#292323", fontSize: "0.82rem", mt: 0.5, lineHeight: 1.5 }}>
              We use essential cookies to maintain secure sessions, remember matrimonial search preferences, and ensure DPDP Act 2023 compliance.{" "}
              <Link
                to="/cookie-policy"
                style={{ color: "#722F43", fontWeight: 600, textDecoration: "underline" }}
              >
                Learn more
              </Link>
            </Typography>
          </Box>
        </Box>

        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button
            size="small"
            variant="outlined"
            onClick={handleDecline}
            sx={{
              color: "#77716E",
              borderColor: "#E8D8D0",
              fontSize: "0.8rem",
              borderRadius: "9999px",
              "&:hover": { borderColor: "#722F43", backgroundColor: "#FFFFFF" },
            }}
          >
            Decline Non-Essential
          </Button>

          <Button
            size="small"
            variant="contained"
            onClick={handleAccept}
            sx={{
              backgroundColor: "#722F43",
              color: "#ffffff",
              fontSize: "0.8rem",
              fontWeight: 600,
              borderRadius: "9999px",
              "&:hover": { backgroundColor: "#542030" },
            }}
          >
            Accept All
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
};

export default CookieConsentBanner;
