import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { AiOutlineClose } from "react-icons/ai";
import { CheckCircle, LocalOfferOutlined } from "@mui/icons-material";
import {
  computePromoPrice,
  getMembershipPlans,
  MembershipPlanItem,
  PROMO_DISCOUNT_AMOUNT,
} from "../../../utils/membership";
import { useCheckPromoCode } from "../../api/User";
import { useBackDismiss } from "../../../hooks/usePlatformShell";
import { SANGAM_TOKENS } from "../../../theme/theme";
import PaymentSuccessScanner from "../../common/PaymentSuccessScanner";

const MembershipDialog = ({
  open,
  onClose,
  onSelectPlan,
  onConfirm,
}: any) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const plans = useMemo(() => getMembershipPlans(), []);

  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [internalScannerOpen, setInternalScannerOpen] = useState(false);
  const [internalPlan, setInternalPlan] = useState<MembershipPlanItem | null>(null);
  const [internalAmount, setInternalAmount] = useState<number | undefined>(undefined);

  const { mutate: checkPromo, isPending: isCheckingPromo } = useCheckPromoCode();

  useBackDismiss(Boolean(open && !internalScannerOpen), () => onClose?.());

  const handleApplyPromo = () => {
    const trimmed = promoCode.trim().toUpperCase();
    if (!trimmed) return;
    setPromoError(null);
    checkPromo(trimmed, {
      onSuccess: (res) => {
        if (res?.success && res?.data?.isValid !== false) {
          setAppliedPromo({
            code: res?.data?.code || res?.data?.promocode || trimmed,
            discount: Number(res?.data?.discount) || PROMO_DISCOUNT_AMOUNT,
          });
        } else {
          setAppliedPromo(null);
          setPromoError(res?.message || "Invalid promo code.");
        }
      },
      onError: (err: any) => {
        setAppliedPromo(null);
        setPromoError(err?.response?.data?.message || "Invalid promo code.");
      },
    });
  };

  const handlePlanClick = (plan: MembershipPlanItem, finalAmount: number) => {
    if (onSelectPlan) {
      onSelectPlan({ ...plan, amount: finalAmount, finalAmount });
      return;
    }
    setInternalPlan(plan);
    setInternalAmount(finalAmount);
    setInternalScannerOpen(true);
    if (onClose) onClose();
  };

  const handleInternalScannerClose = () => {
    setInternalScannerOpen(false);
    setInternalPlan(null);
    setInternalAmount(undefined);
    if (onConfirm) onConfirm();
  };

  return (
    <>
      <Dialog
        open={Boolean(open)}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            borderRadius: isMobile ? 0 : "16px",
            backgroundColor: SANGAM_TOKENS.parchment,
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: isMobile ? "1.25rem" : "1.5rem",
            fontWeight: 700,
            textAlign: "center",
            p: isMobile ? 2 : 2.5,
            backgroundColor: SANGAM_TOKENS.card,
            borderBottom: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          }}
        >
          Membership Plans
          <IconButton
            sx={{ position: "absolute", right: isMobile ? 8 : 14, top: isMobile ? 10 : 14 }}
            onClick={onClose}
            aria-label="Close membership dialog"
          >
            <AiOutlineClose size={isMobile ? 20 : 22} />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: isMobile ? 2 : 3 }}>
          <Typography
            variant="h6"
            sx={{
              textAlign: isMobile ? "center" : "left",
              mb: 2,
              fontWeight: 700,
              color: SANGAM_TOKENS.inkPrimary,
            }}
          >
            Choose the best plan for your family search
          </Typography>

          {/* Promo Code */}
          <Box
            sx={{
              p: 1.5,
              mb: 2.5,
              borderRadius: "12px",
              backgroundColor: SANGAM_TOKENS.card,
              border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            }}
          >
            <Box sx={{ display: "flex", gap: 1, flexDirection: { xs: "column", sm: "row" } }}>
              <TextField
                size="small"
                fullWidth
                placeholder="Promocode (save ₹100)"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LocalOfferOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                variant="outlined"
                onClick={handleApplyPromo}
                disabled={isCheckingPromo || !promoCode.trim()}
                sx={{ minWidth: { sm: 120 } }}
              >
                {isCheckingPromo ? <CircularProgress size={18} /> : "Apply"}
              </Button>
            </Box>
            {appliedPromo && (
              <Alert severity="success" sx={{ mt: 1, py: 0 }}>
                Promo <strong>{appliedPromo.code}</strong> applied (-₹{appliedPromo.discount})
              </Alert>
            )}
            {promoError && (
              <Alert severity="error" sx={{ mt: 1, py: 0 }}>
                {promoError}
              </Alert>
            )}
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
            }}
          >
            {plans.map((plan) => {
              const pricing = computePromoPrice(
                plan.baseAmount,
                Boolean(appliedPromo),
                appliedPromo?.discount ?? PROMO_DISCOUNT_AMOUNT
              );
              const isRec = plan.recommended;

              return (
                <Card
                  key={plan.id}
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    background: isRec
                      ? "linear-gradient(155deg, #881337 0%, #9F1239 100%)"
                      : SANGAM_TOKENS.card,
                    color: isRec ? "#FFFFFF" : SANGAM_TOKENS.inkPrimary,
                    border: isRec
                      ? `2px solid ${SANGAM_TOKENS.champagneGold}`
                      : `1px solid ${SANGAM_TOKENS.sandBorder}`,
                    borderRadius: "16px",
                  }}
                >
                  <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column", p: 2.5 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: isRec ? "#fff" : SANGAM_TOKENS.midnightInk }}>
                        {plan.name}
                      </Typography>
                      <Chip
                        label={plan.discountLabel}
                        size="small"
                        sx={{
                          backgroundColor: SANGAM_TOKENS.champagneGold,
                          color: SANGAM_TOKENS.inkPrimary,
                          fontWeight: 700,
                        }}
                      />
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "baseline", mb: 1.5, gap: 1 }}>
                      <Typography variant="h4" className="ss-tabular" sx={{ fontWeight: 800, color: isRec ? SANGAM_TOKENS.champagneGold : SANGAM_TOKENS.midnightInk }}>
                        ₹{pricing.finalAmount}
                      </Typography>
                      <Typography variant="body2" sx={{ textDecoration: "line-through", opacity: 0.7 }}>
                        {plan.originalPriceLabel}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.85 }}>
                        / {plan.duration}
                      </Typography>
                    </Box>

                    <Divider sx={{ my: 1.5, borderColor: isRec ? "rgba(255,255,255,0.16)" : SANGAM_TOKENS.sandBorder }} />

                    <List dense sx={{ flex: 1, mb: 2 }}>
                      {plan.features.map((feature, i) => (
                        <ListItem key={i} sx={{ px: 0, py: 0.4 }}>
                          <CheckCircle
                            sx={{
                              fontSize: 17,
                              mr: 1.25,
                              color: isRec ? SANGAM_TOKENS.champagneGold : SANGAM_TOKENS.tulsiJade,
                            }}
                          />
                          <Typography variant="body2" sx={{ color: isRec ? "#F8FAFC" : SANGAM_TOKENS.inkPrimary }}>
                            {feature}
                          </Typography>
                        </ListItem>
                      ))}
                    </List>

                    <Button
                      variant="contained"
                      fullWidth
                      size="large"
                      sx={{
                        bgcolor: isRec ? SANGAM_TOKENS.champagneGold : SANGAM_TOKENS.midnightInk,
                        color: isRec ? SANGAM_TOKENS.inkPrimary : "#FFFFFF",
                        "&:hover": {
                          bgcolor: isRec ? "#C49B26" : SANGAM_TOKENS.midnightLight,
                        },
                        fontWeight: 700,
                        borderRadius: "10px",
                      }}
                      onClick={() => handlePlanClick(plan, pricing.finalAmount)}
                    >
                      Get Started — ₹{pricing.finalAmount}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        </DialogContent>

        <DialogActions
          sx={{
            justifyContent: "center",
            p: 2,
            pb: { xs: "calc(16px + env(safe-area-inset-bottom, 0px))", sm: 2 },
            backgroundColor: SANGAM_TOKENS.card,
            borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          }}
        >
          <Button variant="outlined" onClick={onClose} sx={{ minWidth: 140 }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <PaymentSuccessScanner
        open={internalScannerOpen}
        onClose={handleInternalScannerClose}
        onSubmitSuccess={handleInternalScannerClose}
        userType={internalPlan?.name || "PREMIUM MEMBERSHIP"}
        amount={internalAmount}
        buttonText="Submit Confirmation"
      />
    </>
  );
};

export default MembershipDialog;
