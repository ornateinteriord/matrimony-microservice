import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ScannerImg from "../../assets/Scanner.jpeg";
import { toast } from "../../utils/toast";
import { post } from "../api/authHooks";
import TokenService from "../token/tokenService";
import { useBackDismiss } from "../../hooks/usePlatformShell";
import { SANGAM_TOKENS } from "../../theme/theme";

const PaymentSuccessScanner = ({
  open,
  onClose,
  onSubmitSuccess,
  userType,
  amount,
  buttonText,
  skipSubmitApi = false,
}: any) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useBackDismiss(Boolean(open), () => {
    if (!isSubmitting && onClose) onClose();
  });

  const handleSubmit = async () => {
    const planName = userType || "Premium Plan";
    setSubmitError(null);

    if (skipSubmitApi) {
      toast.success(`Payment request submitted for ${planName}! Admin will verify and activate your account shortly.`);
      if (onSubmitSuccess) onSubmitSuccess();
      else if (onClose) onClose();
      return;
    }

    setIsSubmitting(true);
    try {
      const regNo = TokenService?.getRegistrationNo?.();
      const userId = TokenService?.getUserId?.();
      if (regNo || userId) {
        const res: any = await post("/api/user/submit-qr-payment", {
          registration_no: regNo,
          user_id: userId,
          planName,
          ...(typeof amount === "number" && amount > 0 ? { amount } : {}),
        });
        if (res && res.success === false) {
          throw new Error(res.message || "Payment submission could not be recorded.");
        }
      }

      toast.success(
        `Payment request submitted for ${planName}! Admin will verify your transaction and activate your account shortly.`
      );
      if (onSubmitSuccess) {
        onSubmitSuccess();
      } else if (onClose) {
        onClose();
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to submit payment confirmation. Please try again.";
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={Boolean(open)}
      onClose={() => !isSubmitting && onClose?.()}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "16px",
          overflow: "hidden",
          m: { xs: 1.5, sm: 3 },
          maxHeight: { xs: "92dvh", sm: "90dvh" },
        },
      }}
    >
      <DialogTitle
        sx={{
          textAlign: "center",
          fontWeight: 700,
          bgcolor: SANGAM_TOKENS.midnightInk,
          color: "white",
          py: { xs: 1.5, md: 2 },
          pr: 5,
          fontSize: { xs: "1rem", md: "1.2rem" },
          fontFamily: "'Playfair Display', Georgia, serif",
        }}
      >
        Complete Your {userType || "Premium"} Payment
        <IconButton
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close payment modal"
          sx={{
            position: "absolute",
            right: { xs: 8, md: 12 },
            top: { xs: 8, md: 12 },
            color: "white",
            "&:hover": { bgcolor: "rgba(255,255,255,0.2)" },
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0, bgcolor: SANGAM_TOKENS.parchment, overflowY: "auto" }}>
        <Box
          sx={{
            bgcolor: SANGAM_TOKENS.champagneSoft,
            borderBottom: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            py: 1.5,
            px: 3,
            textAlign: "center",
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              color: SANGAM_TOKENS.midnightInk,
              fontWeight: 700,
              fontSize: { xs: "0.95rem", md: "1.05rem" },
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            Selected Membership Plan:
            <Box
              component="span"
              className="ss-tabular"
              sx={{
                bgcolor: SANGAM_TOKENS.midnightInk,
                color: SANGAM_TOKENS.champagneGold,
                border: `1px solid ${SANGAM_TOKENS.champagneGold}`,
                padding: "4px 14px",
                borderRadius: "12px",
                fontWeight: 800,
                letterSpacing: "0.4px",
              }}
            >
              {userType || "Premium Plan"}
              {typeof amount === "number" && amount > 0 ? ` — ₹${amount}` : ""}
            </Box>
          </Typography>
        </Box>

        {submitError && (
          <Box sx={{ px: { xs: 2, md: 3 }, pt: 2 }}>
            <Alert severity="error" sx={{ borderRadius: "10px" }}>
              {submitError}
            </Alert>
          </Box>
        )}

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: "stretch",
            p: { xs: 2, md: 3 },
            gap: { xs: 2, md: 3 },
          }}
        >
          {/* Left Side: QR Code */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              flex: 1.2,
              bgcolor: "white",
              p: { xs: 2, md: 3 },
              borderRadius: "14px",
              border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            }}
          >
            <Typography
              variant="h6"
              sx={{ mb: 1, textAlign: "center", color: SANGAM_TOKENS.inkPrimary, fontWeight: 700, fontSize: { xs: "1rem", md: "1.2rem" } }}
            >
              Scan to Pay via UPI
            </Typography>
            <Box
              component="img"
              src={ScannerImg}
              alt="Payment Scanner - Girija Kalyana"
              sx={{
                width: { xs: "200px", sm: "240px", md: "260px" },
                height: { xs: "200px", sm: "240px", md: "260px" },
                aspectRatio: "1 / 1",
                objectFit: "contain",
                bgcolor: "#ffffff",
                p: 1,
                borderRadius: "12px",
                border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                display: "block",
                margin: "0 auto",
              }}
            />
            <Box
              sx={{
                mt: 1.5,
                px: 2,
                py: 0.8,
                bgcolor: SANGAM_TOKENS.parchment,
                borderRadius: "8px",
                border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                width: "100%",
                maxWidth: "280px",
                textAlign: "center",
              }}
            >
              <Typography variant="body2" sx={{ color: SANGAM_TOKENS.inkMuted, fontWeight: 700, fontSize: "0.85rem" }}>
                UPI Name: <span style={{ color: SANGAM_TOKENS.midnightInk }}>Ornate Interior Decor</span>
              </Typography>
            </Box>
            <Typography
              variant="body2"
              sx={{ mt: 1, textAlign: "center", color: SANGAM_TOKENS.inkMuted, fontSize: "0.82rem" }}
            >
              Use GPay, PhonePe, Paytm, or any UPI app to complete payment.
            </Typography>
          </Box>

          {/* Right Side: Email Info */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              flex: 1,
            }}
          >
            <Box
              sx={{
                width: "100%",
                bgcolor: "white",
                p: { xs: 2, md: 3 },
                borderRadius: "14px",
                border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                height: "100%",
                justifyContent: "center",
              }}
            >
              <Typography
                variant="h6"
                sx={{ mb: 1, textAlign: "center", color: SANGAM_TOKENS.inkPrimary, fontWeight: 700, fontSize: { xs: "1rem", md: "1.2rem" } }}
              >
                Verify Payment
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  textAlign: "center",
                  color: SANGAM_TOKENS.inkMuted,
                  mb: 1.5,
                  fontSize: "0.88rem",
                  lineHeight: 1.5,
                }}
              >
                After payment, share your transaction screenshot to activate your membership:
              </Typography>

              <Box
                sx={{
                  bgcolor: SANGAM_TOKENS.champagneSoft,
                  border: `1px dashed ${SANGAM_TOKENS.champagneGold}`,
                  borderRadius: "10px",
                  p: { xs: 1.25, md: 1.5 },
                  width: "100%",
                  textAlign: "center",
                }}
              >
                <a
                  href="mailto:ornateinteriord@gmail.com"
                  style={{
                    color: SANGAM_TOKENS.midnightInk,
                    textDecoration: "none",
                    fontWeight: 700,
                    fontSize: "0.88rem",
                    wordBreak: "break-all",
                  }}
                >
                  ornateinteriord@gmail.com
                </a>
              </Box>
            </Box>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          justifyContent: "center",
          p: { xs: 1.5, md: 2 },
          pb: { xs: "calc(16px + env(safe-area-inset-bottom, 0px))", md: 2 },
          gap: 1.5,
          bgcolor: SANGAM_TOKENS.card,
          borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
        }}
      >
        <Button
          onClick={onClose}
          disabled={isSubmitting}
          variant="outlined"
          size="large"
          sx={{
            borderColor: SANGAM_TOKENS.sandBorder,
            color: SANGAM_TOKENS.inkPrimary,
            px: { xs: 3, md: 4 },
            borderRadius: "12px",
            fontWeight: 700,
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          variant="contained"
          size="large"
          sx={{
            bgcolor: SANGAM_TOKENS.midnightInk,
            color: "white",
            px: { xs: 3.5, md: 5 },
            borderRadius: "12px",
            fontWeight: 700,
            "&:hover": {
              bgcolor: SANGAM_TOKENS.midnightLight,
            },
          }}
        >
          {isSubmitting ? <CircularProgress size={22} color="inherit" /> : buttonText || "Submit Confirmation"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PaymentSuccessScanner;
