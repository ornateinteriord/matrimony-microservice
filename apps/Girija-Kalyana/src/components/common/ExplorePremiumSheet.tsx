import React, { useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  CheckCircle,
  Close as CloseIcon,
  FavoriteRounded,
  LocalOfferOutlined,
  LockOutlined,
  VerifiedUser,
  WorkspacePremium,
} from "@mui/icons-material";
import {
  computePromoPrice,
  getMembershipPlans,
  MembershipPlanItem,
  PROMO_DISCOUNT_AMOUNT,
  resolveMembershipStatus,
} from "../../utils/membership";
import { useCheckPromoCode } from "../api/User";
import { useBackDismiss } from "../../hooks/usePlatformShell";
import { SANGAM_TOKENS } from "../../theme/theme";
import PaymentSuccessScanner from "./PaymentSuccessScanner";

interface ExplorePremiumSheetProps {
  open: boolean;
  onClose: () => void;
  userProfile?: any;
  receivedCount?: number;
  receivedProfiles?: any[];
  contextMessage?: string;
}

const ExplorePremiumSheet: React.FC<ExplorePremiumSheetProps> = ({
  open,
  onClose,
  userProfile,
  receivedCount = 0,
  receivedProfiles = [],
  contextMessage,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const plans = useMemo(() => getMembershipPlans(), []);
  const membership = useMemo(() => resolveMembershipStatus(userProfile), [userProfile]);

  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    promoterName?: string;
    discount: number;
  } | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  const [scannerOpen, setScannerOpen] = useState(false);
  const [activePlan, setActivePlan] = useState<MembershipPlanItem | null>(null);

  const { mutate: checkPromo, isPending: isCheckingPromo } = useCheckPromoCode();

  useBackDismiss(open && !scannerOpen, onClose);

  const handleApplyPromo = () => {
    const trimmed = promoCode.trim().toUpperCase();
    if (!trimmed) {
      setPromoError("Enter a promoter or coupon code first.");
      return;
    }
    setPromoError(null);
    checkPromo(trimmed, {
      onSuccess: (res) => {
        if (res?.success && res?.data?.isValid !== false) {
          const discount = Number(res?.data?.discount) || PROMO_DISCOUNT_AMOUNT;
          setAppliedPromo({
            code: res?.data?.code || res?.data?.promocode || trimmed,
            promoterName: res?.data?.promoterName,
            discount,
          });
          setPromoError(null);
        } else {
          setAppliedPromo(null);
          setPromoError(res?.message || "Invalid or inactive promo code.");
        }
      },
      onError: (err: any) => {
        setAppliedPromo(null);
        setPromoError(
          err?.response?.data?.message || err?.message || "Could not verify promo code."
        );
      },
    });
  };

  const handleSelectPlan = (plan: MembershipPlanItem) => {
    setActivePlan(plan);
    setScannerOpen(true);
    onClose();
  };

  const activePricing = useMemo(() => {
    if (!activePlan) return null;
    return computePromoPrice(
      activePlan.baseAmount,
      Boolean(appliedPromo),
      appliedPromo?.discount ?? PROMO_DISCOUNT_AMOUNT
    );
  }, [activePlan, appliedPromo]);

  const content = (
    <Box
      sx={{
        p: { xs: 2, sm: 3 },
        pb: { xs: "calc(24px + env(safe-area-inset-bottom, 0px))", sm: 3 },
        backgroundColor: SANGAM_TOKENS.parchment,
      }}
    >
      {/* Mobile drag handle */}
      {isMobile && (
        <Box sx={{ display: "flex", justifyContent: "center", mb: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 5,
              borderRadius: "10px",
              backgroundColor: "#CFC6B8",
            }}
          />
        </Box>
      )}

      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 2,
          mb: 2,
        }}
      >
        <Box>
          <Chip
            icon={<WorkspacePremium sx={{ fontSize: "16px !important", color: `${SANGAM_TOKENS.champagneText} !important` }} />}
            label="EXPLORE MEMBERSHIP PLANS"
            size="small"
            sx={{
              backgroundColor: SANGAM_TOKENS.champagneSoft,
              color: SANGAM_TOKENS.champagneText,
              fontWeight: 800,
              fontSize: "0.7rem",
              letterSpacing: "0.06em",
              mb: 1,
            }}
          />
          <Typography
            variant="h5"
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              color: SANGAM_TOKENS.inkPrimary,
              fontSize: { xs: "1.35rem", sm: "1.65rem" },
            }}
          >
            Connect Directly with Verified Families
          </Typography>
          <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.88rem", mt: 0.4 }}>
            {contextMessage ||
              "Upgrade from your Free tier to unlock Express Interest, direct contact details, and priority placement."}
          </Typography>
        </Box>

        <IconButton
          onClick={onClose}
          aria-label="Close membership plans"
          sx={{
            backgroundColor: SANGAM_TOKENS.card,
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            color: SANGAM_TOKENS.inkPrimary,
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Blurred Who-Liked-You Teaser */}
      {receivedCount > 0 && membership.isFree && (
        <Box
          sx={{
            p: 2,
            mb: 2.5,
            borderRadius: "14px",
            backgroundColor: SANGAM_TOKENS.card,
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            gap: 1.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              {(receivedProfiles.length > 0 ? receivedProfiles.slice(0, 3) : [null, null, null]).map(
                (p, idx) => (
                  <Avatar
                    key={`teaser-${idx}`}
                    src={p?.image}
                    alt="Member"
                    sx={{
                      width: 42,
                      height: 42,
                      ml: idx === 0 ? 0 : -1.5,
                      border: "2px solid #FFFFFF",
                      backgroundColor: SANGAM_TOKENS.sindoorTint,
                      color: SANGAM_TOKENS.sindoorRose,
                      filter: "blur(5px)",
                    }}
                  >
                    {p?.first_name?.charAt(0) || "S"}
                  </Avatar>
                )
              )}
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: "0.92rem", color: SANGAM_TOKENS.inkPrimary }}>
                <FavoriteRounded
                  sx={{ fontSize: 15, color: SANGAM_TOKENS.sindoorRose, mr: 0.6, verticalAlign: "text-bottom" }}
                />
                {receivedCount} {receivedCount === 1 ? "member has" : "members have"} expressed interest in you
              </Typography>
              <Typography sx={{ fontSize: "0.78rem", color: SANGAM_TOKENS.inkMuted }}>
                Reveal who liked your bio-data and respond directly with Silver or Premium.
              </Typography>
            </Box>
          </Box>
          <Chip
            icon={<LockOutlined sx={{ fontSize: "14px !important" }} />}
            label="Members Only"
            size="small"
            sx={{
              backgroundColor: SANGAM_TOKENS.sindoorTint,
              color: SANGAM_TOKENS.sindoorRose,
              fontWeight: 700,
            }}
          />
        </Box>
      )}

      {/* Promo Code Input */}
      <Box
        sx={{
          p: 1.5,
          mb: 2.5,
          borderRadius: "12px",
          backgroundColor: SANGAM_TOKENS.card,
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
        }}
      >
        <Box sx={{ display: "flex", gap: 1, flexDirection: { xs: "column", sm: "row" }, alignItems: "stretch" }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Have a promoter or referral code? Save ₹100"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
            disabled={isCheckingPromo}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LocalOfferOutlined sx={{ fontSize: 18, color: SANGAM_TOKENS.champagneText }} />
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="outlined"
            onClick={handleApplyPromo}
            disabled={isCheckingPromo || !promoCode.trim()}
            sx={{
              minWidth: { sm: 130 },
              borderColor: SANGAM_TOKENS.midnightInk,
              color: SANGAM_TOKENS.midnightInk,
              fontWeight: 700,
              borderRadius: "10px",
            }}
          >
            {isCheckingPromo ? <CircularProgress size={18} /> : "Apply Code"}
          </Button>
        </Box>

        {appliedPromo && (
          <Alert severity="success" sx={{ mt: 1, borderRadius: "10px", py: 0.25 }}>
            Code <strong>{appliedPromo.code}</strong> applied ({appliedPromo.promoterName || "Partner"}) —
            ₹{appliedPromo.discount} off!
          </Alert>
        )}
        {promoError && (
          <Alert severity="error" sx={{ mt: 1, borderRadius: "10px", py: 0.25 }}>
            {promoError}
          </Alert>
        )}
      </Box>

      {/* Plans Comparison Grid */}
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
              elevation={0}
              sx={{
                borderRadius: "16px",
                overflow: "hidden",
                border: isRec
                  ? `2px solid ${SANGAM_TOKENS.champagneGold}`
                  : `1px solid ${SANGAM_TOKENS.sandBorder}`,
                background: isRec
                  ? "linear-gradient(160deg, #881337 0%, #162B49 100%)"
                  : SANGAM_TOKENS.card,
                color: isRec ? "#FFFFFF" : SANGAM_TOKENS.inkPrimary,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardContent sx={{ p: 2.5, flex: 1, display: "flex", flexDirection: "column" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                  <Typography
                    sx={{
                      fontFamily: "'Playfair Display', Georgia, serif",
                      fontWeight: 700,
                      fontSize: "1.2rem",
                      color: isRec ? "#FFFFFF" : SANGAM_TOKENS.midnightInk,
                    }}
                  >
                    {plan.name}
                  </Typography>
                  <Chip
                    label={isRec ? "MOST POPULAR" : plan.discountLabel}
                    size="small"
                    sx={{
                      backgroundColor: isRec ? SANGAM_TOKENS.champagneGold : SANGAM_TOKENS.champagneSoft,
                      color: SANGAM_TOKENS.inkPrimary,
                      fontWeight: 800,
                      fontSize: "0.68rem",
                    }}
                  />
                </Box>

                <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.25, my: 1 }}>
                  <Typography
                    className="ss-tabular"
                    sx={{
                      fontSize: "2rem",
                      fontWeight: 800,
                      color: isRec ? SANGAM_TOKENS.champagneGold : SANGAM_TOKENS.midnightInk,
                    }}
                  >
                    ₹{pricing.finalAmount}
                  </Typography>
                  <Typography
                    className="ss-tabular"
                    sx={{
                      textDecoration: "line-through",
                      fontSize: "0.95rem",
                      color: isRec ? "rgba(255,255,255,0.6)" : SANGAM_TOKENS.inkMuted,
                    }}
                  >
                    {plan.originalPriceLabel}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      color: isRec ? "rgba(255,255,255,0.8)" : SANGAM_TOKENS.inkMuted,
                    }}
                  >
                    / {plan.duration}
                  </Typography>
                </Box>

                <Divider
                  sx={{
                    my: 1.5,
                    borderColor: isRec ? "rgba(255,255,255,0.14)" : SANGAM_TOKENS.sandBorder,
                  }}
                />

                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.9, mb: 2.5, flex: 1 }}>
                  {plan.features.map((feat) => (
                    <Box key={feat} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <CheckCircle
                        sx={{
                          fontSize: 17,
                          color: isRec ? SANGAM_TOKENS.champagneGold : SANGAM_TOKENS.tulsiJade,
                          flexShrink: 0,
                        }}
                      />
                      <Typography
                        sx={{
                          fontSize: "0.86rem",
                          color: isRec ? "rgba(255,255,255,0.92)" : SANGAM_TOKENS.inkPrimary,
                        }}
                      >
                        {feat}
                      </Typography>
                    </Box>
                  ))}
                </Box>

                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => handleSelectPlan(plan)}
                  sx={{
                    minHeight: 46,
                    borderRadius: "12px",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    backgroundColor: isRec
                      ? SANGAM_TOKENS.champagneGold
                      : SANGAM_TOKENS.midnightInk,
                    color: isRec ? SANGAM_TOKENS.inkPrimary : "#FFFFFF",
                    "&:hover": {
                      backgroundColor: isRec ? "#C49B26" : SANGAM_TOKENS.midnightLight,
                    },
                  }}
                >
                  Choose {plan.shortName} — ₹{pricing.finalAmount}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      {/* Free tier reassurance + trust footer */}
      <Box
        sx={{
          mt: 2.5,
          pt: 1.5,
          borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, color: SANGAM_TOKENS.inkMuted }}>
          <VerifiedUser sx={{ fontSize: 16, color: SANGAM_TOKENS.tulsiJade }} />
          <Typography sx={{ fontSize: "0.78rem" }}>
            Free members can browse, pass &amp; shortlist profiles anytime.
          </Typography>
        </Box>
        <Button
          size="small"
          onClick={onClose}
          sx={{ color: SANGAM_TOKENS.inkMuted, fontWeight: 600 }}
        >
          Continue as Free Member
        </Button>
      </Box>
    </Box>
  );

  return (
    <>
      {isMobile ? (
        <Drawer
          anchor="bottom"
          open={open}
          onClose={onClose}
          ModalProps={{ disableScrollLock: true }}
          sx={{ zIndex: (theme) => theme.zIndex.modal }}
          PaperProps={{
            sx: {
              borderTopLeftRadius: "20px",
              borderTopRightRadius: "20px",
              maxHeight: "90dvh",
              backgroundColor: SANGAM_TOKENS.parchment,
              overflowY: "auto",
            },
          }}
        >
          {content}
        </Drawer>
      ) : (
        <Dialog
          open={open}
          onClose={onClose}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: "16px",
              backgroundColor: SANGAM_TOKENS.parchment,
              overflow: "hidden",
            },
          }}
        >
          <DialogContent sx={{ p: 0 }}>{content}</DialogContent>
        </Dialog>
      )}

      <PaymentSuccessScanner
        open={scannerOpen}
        onClose={() => {
          setScannerOpen(false);
          setActivePlan(null);
        }}
        onSubmitSuccess={() => {
          setScannerOpen(false);
          setActivePlan(null);
        }}
        userType={activePlan?.name || "PREMIUM MEMBERSHIP"}
        amount={activePricing?.finalAmount}
        buttonText="Confirm Payment"
      />
    </>
  );
};

export default ExplorePremiumSheet;
