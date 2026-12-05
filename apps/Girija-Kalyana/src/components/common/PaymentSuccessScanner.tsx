import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ScannerImg from "../../assets/Scanner.jpeg";
import { toast } from "react-toastify";
import { post } from "../api/authHooks";
import TokenService from "../token/tokenService";

interface PaymentSuccessScannerProps {
  open: boolean;
  onClose: () => void;
  onSubmitSuccess?: () => void;
  userType?: string;
  amount?: number;
  buttonText?: string;
  skipSubmitApi?: boolean;
  registrationNo?: string;
}

const PaymentSuccessScanner = ({
  open,
  onClose,
  onSubmitSuccess,
  userType,
  amount,
  buttonText,
  skipSubmitApi = false,
  registrationNo,
}: PaymentSuccessScannerProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    const planName = userType || "Premium Plan";
    setIsSubmitting(true);
    try {
      if (!skipSubmitApi) {
        const regNo = registrationNo || TokenService?.getRegistrationNo?.();
        const userId = TokenService?.getUserId?.();
        if (regNo || userId) {
          await post("/api/user/submit-qr-payment", {
            registration_no: regNo,
            user_id: userId,
            planName,
            ...(typeof amount === "number" && amount > 0 ? { amount } : {}),
          });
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
    } catch (err) {
      console.log("Error submitting QR payment:", err);
      toast.error("Failed to submit payment request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "16px",
          overflow: "hidden",
        },
      }}
    >
      <DialogTitle
        sx={{
          textAlign: "center",
          fontFamily: "'Playfair Display', Georgia, serif",
          fontWeight: 700,
          bgcolor: "#722F43",
          borderBottom: "2px solid #C49A55",
          color: "white",
          py: { xs: 1.25, md: 1.75 },
          fontSize: { xs: "1.05rem", md: "1.25rem" },
        }}
      >
        Complete Your {userType || "Premium"} Payment
        <IconButton
          onClick={onClose}
          sx={{
            position: "absolute",
            right: { xs: 6, md: 12 },
            top: { xs: 6, md: 12 },
            color: "white",
            "&:hover": { bgcolor: "rgba(255,255,255,0.2)" },
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 0, bgcolor: "#FAF6F0", overflow: "hidden" }}>
        <Box
          sx={{
            bgcolor: "#E8D8D0",
            borderBottom: "1px solid rgba(196, 154, 85, 0.35)",
            py: 1.5,
            px: 3,
            textAlign: "center",
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              color: "#881337",
              fontWeight: 700,
              fontSize: { xs: "0.95rem", md: "1.1rem" },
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
              sx={{
                bgcolor: "#881337",
                color: "#fef08a",
                border: "1px solid #D4AF37",
                padding: "4px 16px",
                borderRadius: "20px",
                fontWeight: 800,
                letterSpacing: "0.5px",
                boxShadow: "0 2px 6px rgba(136, 19, 55, 0.25)",
              }}
            >
              {userType || "Premium Plan"}
              {typeof amount === "number" && amount > 0 ? ` — ₹${amount}` : ""}
            </Box>
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: "stretch",
            p: { xs: 1.5, md: 3 },
            gap: { xs: 1.5, md: 4 },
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
              p: { xs: 1.5, md: 3 },
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
            }}
          >
            <Typography
              variant="h6"
              sx={{
                mb: 1,
                textAlign: "center",
                color: "#1f2937",
                fontWeight: 700,
                fontSize: { xs: "0.9rem", md: "1.25rem" },
              }}
            >
              Scan to Pay
            </Typography>
            <Box
              component="img"
              src={ScannerImg}
              alt="Payment Scanner - Girija Kalyana"
              sx={{
                width: { xs: "220px", sm: "250px", md: "270px" },
                height: { xs: "220px", sm: "250px", md: "270px" },
                aspectRatio: "1 / 1",
                objectFit: "contain",
                bgcolor: "#ffffff",
                p: 1,
                borderRadius: "12px",
                border: "1px solid #e5e7eb",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                display: "block",
                margin: "0 auto",
              }}
            />
            <Box
              sx={{
                mt: 1.5,
                px: 2,
                py: 0.8,
                bgcolor: "#f3f4f6",
                borderRadius: "6px",
                border: "1px solid #e5e7eb",
                width: "100%",
                maxWidth: "280px",
                textAlign: "center",
              }}
            >
              <Typography
                variant="body2"
                sx={{ color: "#374151", fontWeight: 700, fontSize: "0.85rem" }}
              >
                UPI Name:{" "}
                <span style={{ color: "#881337" }}>Ornate Interior Decor</span>
              </Typography>
            </Box>
            <Typography
              variant="body2"
              sx={{
                mt: 1,
                textAlign: "center",
                color: "#6b7280",
                fontSize: "0.85rem",
                display: { xs: "none", md: "block" },
              }}
            >
              Use any UPI app (GPay, PhonePe, Paytm) to complete the transaction.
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
                p: { xs: 1.5, md: 3 },
                borderRadius: "12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                height: "100%",
                justifyContent: "center",
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  mb: 1,
                  textAlign: "center",
                  color: "#1f2937",
                  fontWeight: 700,
                  fontSize: { xs: "0.9rem", md: "1.25rem" },
                }}
              >
                Verify Payment
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  textAlign: "center",
                  color: "#4b5563",
                  mb: 1.5,
                  fontSize: "0.9rem",
                  lineHeight: 1.4,
                  display: { xs: "none", md: "block" },
                }}
              >
                After a successful payment, please share a screenshot of the
                transaction to the email address below to activate your
                membership.
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  textAlign: "center",
                  color: "#4b5563",
                  mb: 1,
                  fontSize: "0.8rem",
                  display: { xs: "block", md: "none" },
                }}
              >
                Share payment screenshot to:
              </Typography>

              <Box
                sx={{
                  bgcolor: "#fff7ed",
                  border: "1px dashed #fdba74",
                  borderRadius: "8px",
                  p: { xs: 1, md: 1.5 },
                  width: "100%",
                  textAlign: "center",
                  transition: "all 0.2s",
                  "&:hover": {
                    bgcolor: "#ffedd5",
                    borderColor: "#f97316",
                  },
                }}
              >
                <a
                  href="mailto:ornateinteriord@gmail.com"
                  style={{
                    color: "#9a3412",
                    textDecoration: "none",
                    fontWeight: 700,
                    fontSize: "0.85rem",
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
          gap: 2,
          bgcolor: "#f8f9fa",
          borderTop: "1px solid #e5e7eb",
        }}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          size="large"
          disabled={isSubmitting}
          sx={{
            borderColor: "#6b7280",
            color: "#374151",
            px: { xs: 4, md: 5 },
            py: { xs: 1, md: 1.2 },
            borderRadius: "30px",
            fontWeight: 700,
            fontSize: { xs: "1rem", md: "1.1rem" },
            textTransform: "none",
            "&:hover": {
              borderColor: "#374151",
              bgcolor: "#f3f4f6",
            },
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          size="large"
          disabled={isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" /> : null}
          sx={{
            bgcolor: "#881337",
            color: "white",
            px: { xs: 5, md: 6 },
            py: { xs: 1, md: 1.2 },
            borderRadius: "30px",
            fontWeight: 700,
            fontSize: { xs: "1rem", md: "1.1rem" },
            textTransform: "none",
            boxShadow: "0 8px 20px rgba(136, 19, 55, 0.3)",
            "&:hover": {
              bgcolor: "#70102e",
              boxShadow: "0 10px 25px rgba(136, 19, 55, 0.4)",
            },
          }}
        >
          {buttonText || "Submit"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PaymentSuccessScanner;
