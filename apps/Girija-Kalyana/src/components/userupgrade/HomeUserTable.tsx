import { useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Box,
  Container,
  useMediaQuery,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from "@mui/material";
import { AiOutlineClose } from "react-icons/ai";
import MembershipUpgradeCards from "../common/MembershipUpgradeCards";
import PaymentSuccessScanner from "../common/PaymentSuccessScanner";

const HomeUserTable = () => {
  const [open, setOpen] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ name: string; amount: number } | null>(null);
  const [appliedPromocode, setAppliedPromocode] = useState<any>(null);
  const [currentMembership, ] = useState(null);
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));

  const handleUpgrade = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handlePlanSelect = (plan: any) => {
    const baseAmount = parseInt(String(plan.discountedPrice || "0").replace(/[^\d]/g, ""), 10) || 0;
    const discount =
      appliedPromocode?.isValid && appliedPromocode?.planId === plan.name
        ? Number(appliedPromocode.discount || 0)
        : 0;
    setSelectedPlan({
      name: plan.name,
      amount: Math.max(baseAmount - discount, 0),
    });
    setOpen(false);
    setShowScanner(true);
  };

  const handleScannerClose = () => {
    setShowScanner(false);
    setSelectedPlan(null);
  };

  return (
    <Box sx={{ width: "100%", overflowX: "hidden" }}>
      <Container
        sx={{
          mb: 0,
          mt: 0,
          px: isSmallScreen ? 1 : 3,
          maxWidth: isSmallScreen ? "100%" : "lg",
        }}
      >
        <Box textAlign="center" mb={3}>
          <Typography
            variant="subtitle1"
            color="textSecondary"
            mt={1}
            sx={{ fontSize: isSmallScreen ? "0.9rem" : "1rem" }}
          >
            Choose your plan and enjoy <strong>exclusive benefits</strong> tailored for you!
          </Typography>
        </Box>

        {currentMembership && (
          <Box
            sx={{
              border: "1px solid black",
              padding: isSmallScreen ? "8px" : "10px",
              borderRadius: "10px",
              background: "black",
              mb: 3,
              display: "flex",
              flexDirection: isSmallScreen ? "column" : "row",
              alignItems: "center",
              justifyContent: "space-around",
              gap: isSmallScreen ? 1 : 0,
            }}
          >
            <Typography
              variant={isSmallScreen ? "subtitle1" : "h6"}
              sx={{ fontWeight: "bold", color: "#fff", textAlign: isSmallScreen ? "center" : "left" }}
            >
              Current Plan: <span style={{ color: "#fff" }}>{currentMembership.type}</span>
            </Typography>
            <Typography
              variant={isSmallScreen ? "subtitle1" : "h6"}
              sx={{ color: "#fff", fontWeight: "bold", textAlign: isSmallScreen ? "center" : "left" }}
            >
              Price: {currentMembership.price}
            </Typography>
            <Button
              variant="outlined"
              sx={{
                fontSize: isSmallScreen ? "14px" : "16px",
                fontWeight: "bold",
                background: "red",
                color: "#fff",
                textTransform: "capitalize",
                border: "none",
                width: isSmallScreen ? "100%" : "auto",
                mt: isSmallScreen ? 1 : 0,
              }}
            >
              Remove Membership
            </Button>
          </Box>
        )}

        <Grid container justifyContent="center">
          <Grid
            item
            xs={12}
            sm={6}
            md={4}
            sx={{
              display: "flex",
              justifyContent: "center",
              maxWidth: isSmallScreen ? "100%" : "400px",
            }}
          >
            <Card
              sx={{
                p: 0,
                textAlign: "center",
                boxShadow: "0 8px 24px rgba(128, 0, 0, 0.22)",
                borderRadius: 3,
                position: "relative",
                overflow: "hidden",
                background: "linear-gradient(135deg, #800000 0%, #991B1B 45%, #B45309 100%)",
                color: "#fff",
                width: isSmallScreen ? "300px" : "500px",
                marginBottom: "15px",
                border: "1px solid rgba(255, 255, 255, 0.15)",
              }}
            >
              <CardContent sx={{ p: isSmallScreen ? 2.5 : 3.5 }}>
                <Typography
                  variant={isSmallScreen ? "h6" : "h5"}
                  fontWeight={700}
                  sx={{ fontSize: isSmallScreen ? "1.25rem" : "1.5rem", color: "#ffffff", letterSpacing: "0.3px" }}
                >
                  Upgrade Your Membership
                </Typography>
                <Typography
                  variant={isSmallScreen ? "subtitle1" : "h6"}
                  sx={{ mt: 1, opacity: 0.95, color: "#FDE68A", fontSize: isSmallScreen ? "0.95rem" : "1.05rem" }}
                >
                  Unlock premium features & connect directly
                </Typography>
                <Button
                  variant="contained"
                  sx={{
                    mt: 2.5,
                    backgroundColor: "#D4AF37",
                    color: "#1F2937",
                    fontWeight: 700,
                    borderRadius: "20px",
                    textTransform: "capitalize",
                    fontSize: isSmallScreen ? "0.875rem" : "1rem",
                    padding: isSmallScreen ? "6px 20px" : "8px 26px",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
                    "&:hover": { backgroundColor: "#E6CA65" },
                  }}
                  onClick={handleUpgrade}
                >
                  Upgrade Now
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        fullScreen={isSmallScreen}
      >
        <DialogTitle
          sx={{
            fontSize: isSmallScreen ? "1.25rem" : "1.5rem",
            fontWeight: 700,
            textAlign: "center",
            p: isSmallScreen ? 2 : 3,
          }}
        >
          Membership Plans
          <IconButton
            sx={{
              position: "absolute",
              right: isSmallScreen ? 8 : 15,
              top: isSmallScreen ? 8 : 15,
            }}
            onClick={handleClose}
          >
            <AiOutlineClose size={isSmallScreen ? 20 : 24} />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ p: isSmallScreen ? 2 : 3 }}>
          <MembershipUpgradeCards
            onPlanSelect={handlePlanSelect}
            onPromocodeApply={() => {}}
            appliedPromocode={appliedPromocode}
            setAppliedPromocode={setAppliedPromocode}
            isProcessingPayment={false}
            setIsProcessingPayment={() => {}}
            processingPlanId={null}
            setProcessingPlanId={() => {}}
          />
        </DialogContent>

        <DialogActions sx={{ justifyContent: "center", p: 2 }}>
          <Button
            variant="outlined"
            onClick={handleClose}
            sx={{
              color: "#333",
              borderColor: "#ccc",
              fontWeight: "bold",
              textTransform: "capitalize",
              "&:hover": {
                backgroundColor: "rgba(0, 0, 0, 0.08)", 
                borderColor: "#bbb",
              },
            }}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>

      <PaymentSuccessScanner
        open={showScanner}
        onClose={handleScannerClose}
        onSubmitSuccess={handleScannerClose}
        userType={selectedPlan?.name || "Premium Plan"}
        amount={selectedPlan?.amount}
        buttonText="Submit"
      />
    </Box>
  );
};

export default HomeUserTable;