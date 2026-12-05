import React, { useState, useCallback } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Divider,
  List,
  ListItem,
  Chip,
  useMediaQuery,
  useTheme,
  CircularProgress,
} from "@mui/material";
import { CheckCircle } from "@mui/icons-material";
import { toast } from "../../utils/toast";
import { membershipOptions } from "../../assets/memberShipOptions/MemberShipPlans";
import PromocodeDialog from "../Userprofile/MembershipDailog/PromocodeDialog";

const MembershipUpgradeCards = ({
  onPlanSelect,
  onPromocodeApply,
  appliedPromocode,
  setAppliedPromocode,
  isProcessingPayment,
  processingPlanId,
}: any) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [selectedPlanForPromocode, setSelectedPlanForPromocode] = useState<any>(null);
  const [promocodeOpen, setPromocodeOpen] = useState(false);

  const handlePromocodeApply = (promocodeData: any) => {
    if (setAppliedPromocode) {
      setAppliedPromocode({
        ...promocodeData,
        planId: selectedPlanForPromocode?.name,
      });
    }
    if (onPromocodeApply) {
      onPromocodeApply(promocodeData);
    }
    setPromocodeOpen(false);
  };

  const handlePromocodeClick = useCallback((plan: any) => {
    setSelectedPlanForPromocode(plan);
    setPromocodeOpen(true);
  }, []);

  const calculateFinalAmount = (plan: any) => {
    const baseAmount = parseInt(
      String(plan.discountedPrice).replace("₹", "").replace(",", "").replace(".", ""),
      10
    );
    if (appliedPromocode && appliedPromocode.isValid && appliedPromocode.planId === plan.name) {
      return Math.max(baseAmount - appliedPromocode.discount, 0);
    }
    return baseAmount;
  };

  const isPromocodeAppliedForPlan = (plan: any) => {
    return appliedPromocode && appliedPromocode.isValid && appliedPromocode.planId === plan.name;
  };

  const handleGetStarted = useCallback(
    async (plan: any) => {
      if (isProcessingPayment || processingPlanId) return;
      if (onPlanSelect) {
        onPlanSelect(plan);
      }
    },
    [isProcessingPayment, processingPlanId, onPlanSelect]
  );

  return (
    <>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
          gap: 3,
          alignItems: "stretch",
        }}
      >
        {membershipOptions.map((plan, index) => {
          const isPremium = plan.name.includes("PREMIUM");
          const promoActive = isPromocodeAppliedForPlan(plan);

          return (
            <Card
              key={index}
              className="gk-ornate-card"
              sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                borderRadius: "20px",
                border: isPremium ? "2px solid #C49A55" : "1px solid rgba(196, 154, 85, 0.45)",
                background: isPremium
                  ? "linear-gradient(155deg, #542030 0%, #722F43 60%, #8C4055 100%)"
                  : "#FFFFFF",
                color: isPremium ? "#FFFFFF" : "#292323",
                boxShadow: isPremium
                  ? "0 18px 40px rgba(84, 32, 48, 0.22)"
                  : "0 8px 24px rgba(41, 35, 35, 0.06)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  height: 4,
                  width: "100%",
                  background: isPremium
                    ? "linear-gradient(90deg, #C49A55, #D6B77B, #C49A55)"
                    : "linear-gradient(90deg, #722F43, #C49A55)",
                }}
              />

              <CardContent sx={{ p: { xs: 2.75, sm: 3.5 }, display: "flex", flexDirection: "column", flexGrow: 1 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5, gap: 1, flexWrap: "wrap" }}>
                  <Chip
                    label={isPremium ? "RECOMMENDED" : plan.duration}
                    size="small"
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.72rem",
                      letterSpacing: "0.06em",
                      backgroundColor: isPremium ? "#C49A55" : "rgba(114, 47, 67, 0.08)",
                      color: isPremium ? "#292323" : "#722F43",
                      borderRadius: "9999px",
                    }}
                  />
                  <Chip
                    label={plan.discount}
                    size="small"
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.72rem",
                      backgroundColor: isPremium ? "rgba(255,255,255,0.16)" : "rgba(196, 154, 85, 0.18)",
                      color: isPremium ? "#FAF6F0" : "#9B7435",
                      borderRadius: "9999px",
                    }}
                  />
                </Box>

                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontWeight: 700,
                    color: isPremium ? "#FFFFFF" : "#292323",
                    mb: 1,
                    fontSize: isMobile ? "1.35rem" : "1.5rem",
                  }}
                >
                  {plan.name}
                </Typography>

                <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.25, mb: 0.5, flexWrap: "wrap" }}>
                  {promoActive ? (
                    <>
                      <Typography
                        variant="h3"
                        sx={{
                          fontFamily: "'Playfair Display', Georgia, serif",
                          fontWeight: 700,
                          color: isPremium ? "#D6B77B" : "#15803D",
                        }}
                      >
                        ₹{calculateFinalAmount(plan)}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          textDecoration: "line-through",
                          color: isPremium ? "rgba(250,246,240,0.72)" : "#77716E",
                        }}
                      >
                        {plan.discountedPrice}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          textDecoration: "line-through",
                          color: isPremium ? "rgba(250,246,240,0.5)" : "#77716E",
                        }}
                      >
                        {plan.originalPrice}
                      </Typography>
                    </>
                  ) : (
                    <>
                      <Typography
                        variant="h3"
                        sx={{
                          fontFamily: "'Playfair Display', Georgia, serif",
                          fontWeight: 700,
                          color: isPremium ? "#D6B77B" : "#722F43",
                        }}
                      >
                        {plan.discountedPrice}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          textDecoration: "line-through",
                          color: isPremium ? "rgba(250,246,240,0.68)" : "#77716E",
                        }}
                      >
                        {plan.originalPrice}
                      </Typography>
                    </>
                  )}
                </Box>

                <Typography
                  variant="caption"
                  sx={{
                    color: isPremium ? "#E8D8D0" : "#77716E",
                    fontWeight: 600,
                    letterSpacing: "0.04em",
                  }}
                >
                  Validity: {plan.duration}
                </Typography>

                <Divider
                  sx={{
                    my: 2,
                    borderColor: isPremium ? "rgba(214, 183, 123, 0.28)" : "#E8D8D0",
                  }}
                />

                <List dense sx={{ flexGrow: 1, mb: 2 }}>
                  {plan.features.map((feature: string, i: number) => (
                    <ListItem key={i} sx={{ px: 0, py: 0.55, gap: 1.25 }}>
                      <CheckCircle
                        sx={{
                          fontSize: 18,
                          color: isPremium ? "#D6B77B" : "#C49A55",
                          flexShrink: 0,
                        }}
                      />
                      <Typography
                        variant="body2"
                        sx={{ color: isPremium ? "rgba(250, 246, 240, 0.94)" : "#292323", fontWeight: 500 }}
                      >
                        {feature}
                      </Typography>
                    </ListItem>
                  ))}
                </List>

                {promoActive && (
                  <Box
                    sx={{
                      mb: 2,
                      p: 1.5,
                      borderRadius: "12px",
                      backgroundColor: isPremium ? "rgba(214, 183, 123, 0.16)" : "rgba(21, 128, 61, 0.08)",
                      border: isPremium ? "1px solid rgba(214, 183, 123, 0.5)" : "1px solid rgba(21, 128, 61, 0.3)",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: isPremium ? "#FAF6F0" : "#15803D",
                        fontWeight: 700,
                        fontSize: "0.84rem",
                      }}
                    >
                      Promocode &ldquo;{appliedPromocode.promocode}&rdquo; applied — ₹{appliedPromocode.discount} saved
                    </Typography>
                  </Box>
                )}

                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  sx={{
                    backgroundColor: isPremium ? "#C49A55" : "#722F43",
                    color: isPremium ? "#292323" : "#FFFFFF",
                    "&:hover": {
                      backgroundColor: isPremium ? "#D6B77B" : "#542030",
                    },
                    minHeight: 46,
                    fontWeight: 700,
                    borderRadius: "9999px",
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleGetStarted(plan);
                  }}
                  disabled={isProcessingPayment}
                  startIcon={processingPlanId === plan.name ? <CircularProgress size={18} /> : null}
                >
                  {processingPlanId === plan.name ? "Processing..." : "Get Started"}
                </Button>

                <Button
                  variant="text"
                  sx={{
                    mt: 1.25,
                    color: isPremium ? "#D6B77B" : "#722F43",
                    textDecoration: "underline",
                    fontSize: "0.84rem",
                    fontWeight: 600,
                    minHeight: 36,
                    "&:hover": {
                      backgroundColor: isPremium ? "rgba(255,255,255,0.08)" : "rgba(114,47,67,0.06)",
                      boxShadow: "none",
                    },
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handlePromocodeClick(plan);
                  }}
                  disabled={isProcessingPayment}
                >
                  {promoActive ? "Promocode Applied ✓" : "Have a Promocode? Save ₹100"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      <PromocodeDialog
        open={promocodeOpen}
        onClose={() => setPromocodeOpen(false)}
        onPromocodeApply={handlePromocodeApply}
      />
    </>
  );
};

export default MembershipUpgradeCards;
