import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Divider,
  Container,
  useTheme,
  useMediaQuery,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  CircularProgress,
  Chip,
  Grid,
} from '@mui/material';
import {
  CreditCard,
  Shield,
  VerifiedUser,
  Star,
  Favorite,
  Lock,
  Public,
  PhoneAndroid,
  Close as CloseIcon,
} from '@mui/icons-material';
import Navbar from '../navbar/Navbar';
import Footer from '../footer/Footer';
import SEOHead from '../common/SEOHead';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { post } from '../api/authHooks';
import MembershipUpgradeCards from '../common/MembershipUpgradeCards';
import OrnamentalDivider from '../UI/OrnamentalDivider';

const MembershipPlans = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const [promocodeDialogOpen, setPromocodeDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [promocode, setPromocode] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [isPromoApplied, setIsPromoApplied] = useState(false);
  const [appliedPromocodePlan, setAppliedPromocodePlan] = useState<any>(null);

  const benefits = [
    { icon: <Star sx={{ color: '#C49A55' }} />, text: 'Verified quality matches' },
    { icon: <Favorite sx={{ color: '#722F43' }} />, text: 'Express interest directly' },
    { icon: <Lock sx={{ color: '#C49A55' }} />, text: 'Granular photo privacy controls' },
    { icon: <Public sx={{ color: '#722F43' }} />, text: 'Community & global reach' },
    { icon: <PhoneAndroid sx={{ color: '#C49A55' }} />, text: 'Mobile-first member portal' },
  ];

  const handlePlanSelection = (planName: string) => {
    const planRoles: Record<string, string> = {
      'PREMIUM MEMBERSHIP': 'PremiumUser',
      'SILVER MEMBERSHIP': 'SilverUser',
    };

    const planType = planRoles[planName] || 'FreeUser';
    const promocodeParam = isPromoApplied && promocode ? `&promocode=${promocode}` : '';
    navigate(`/register?type=${planType}${promocodeParam}`);
  };

  const handleApplyPromocode = async () => {
    if (!promocode.trim()) {
      toast.error('Please enter a promocode');
      return;
    }

    setIsChecking(true);
    try {
      const response = await post('/api/promoter/promocheck', {
        promocode: promocode.trim(),
      });

      if (response?.success) {
        toast.success(response.message || 'Promocode applied successfully! ₹100 discount applied.');
        setIsPromoApplied(true);
        setAppliedPromocodePlan(selectedPlan?.name);
        setPromocodeDialogOpen(false);
      } else {
        toast.error(response?.message || 'Invalid promocode');
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error.message;
      toast.error(errorMessage || 'Invalid promocode');
    } finally {
      setIsChecking(false);
    }
  };

  const handleCloseDialog = () => {
    setPromocodeDialogOpen(false);
    setSelectedPlan(null);
  };

  const handlePlanSelect = (plan: any) => {
    handlePlanSelection(plan.name);
  };

  return (
    <>
      <SEOHead
        title="Membership Plans"
        description="Compare Girija Kalyana Free, Silver, and Premium matrimonial membership plans with transparent pricing and referral promocode discounts."
        canonicalUrl="https://girijakalyana.com/membership"
      />
      <Navbar />

      <Box
        sx={{
          backgroundColor: '#FAF6F0',
          minHeight: '100vh',
          pt: { xs: 11, md: 13 },
          pb: { xs: 7, md: 9 },
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
            <Chip
              label="MEMBERSHIP PLANS"
              size="small"
              sx={{
                backgroundColor: 'rgba(196, 154, 85, 0.18)',
                color: '#722F43',
                border: '1px solid rgba(196, 154, 85, 0.45)',
                fontWeight: 700,
                letterSpacing: '0.08em',
                borderRadius: '9999px',
                mb: 1.5,
              }}
            />
            <Typography
              component="h1"
              sx={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: { xs: '1.9rem', sm: '2.5rem', md: '2.85rem' },
                fontWeight: 700,
                color: '#292323',
                mb: 1,
              }}
            >
              Find Your Perfect Match — Membership Plans
            </Typography>
            <OrnamentalDivider width={220} sx={{ my: 1 }} />
            <Typography variant="body1" sx={{ color: '#77716E', maxWidth: 640, mx: 'auto' }}>
              Transparent pricing with verified community access. Apply a referral promocode for an instant ₹100 discount.
            </Typography>
          </Box>

          <Grid container spacing={4} alignItems="stretch">
            <Grid item xs={12} lg={4}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 3, sm: 3.5 },
                  borderRadius: '20px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid rgba(196, 154, 85, 0.4)',
                  borderTop: '4px solid #722F43',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontWeight: 700,
                    color: '#722F43',
                    mb: 1.5,
                  }}
                >
                  Why Upgrade Your Membership?
                </Typography>

                <List sx={{ flexGrow: 1 }}>
                  {benefits.map((item, index) => (
                    <ListItem key={index} sx={{ px: 0, py: 0.75 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                      <Typography variant="body2" sx={{ color: '#292323', fontWeight: 500 }}>
                        {item.text}
                      </Typography>
                    </ListItem>
                  ))}
                </List>

                <Divider sx={{ my: 2, borderColor: '#E8D8D0' }} />

                <Typography variant="body2" sx={{ mb: 2, color: '#77716E', lineHeight: 1.65 }}>
                  Our plans are designed to help families connect directly and securely while preserving privacy.
                </Typography>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: '14px',
                    backgroundColor: '#FAF6F0',
                    border: '1px dashed #C49A55',
                  }}
                >
                  <Typography variant="body2" sx={{ color: '#542030', textAlign: 'center', fontWeight: 600 }}>
                    Prefer to start free?{' '}
                    <Box
                      component="span"
                      onClick={() => navigate('/register')}
                      sx={{ color: '#722F43', textDecoration: 'underline', cursor: 'pointer', fontWeight: 700 }}
                    >
                      Register Free Here
                    </Box>
                  </Typography>
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} lg={8}>
              <MembershipUpgradeCards
                onPlanSelect={handlePlanSelect}
                onPromocodeApply={() => {}}
                appliedPromocode={
                  isPromoApplied
                    ? { promocode, isValid: true, discount: 100, planId: appliedPromocodePlan }
                    : null
                }
                setAppliedPromocode={(promocodeData: any) => {
                  if (promocodeData && promocodeData.isValid) {
                    setIsPromoApplied(true);
                    setPromocode(promocodeData.promocode);
                    setAppliedPromocodePlan(promocodeData.planId);
                  } else {
                    setIsPromoApplied(false);
                    setPromocode('');
                    setAppliedPromocodePlan(null);
                  }
                }}
                isProcessingPayment={false}
                setIsProcessingPayment={() => {}}
                processingPlanId={null}
                setProcessingPlanId={() => {}}
              />
            </Grid>
          </Grid>

          {/* Trust & Payment Options */}
          <Paper
            elevation={0}
            sx={{
              mt: { xs: 5, md: 7 },
              p: { xs: 3, sm: 4 },
              borderRadius: '20px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E8D8D0',
              textAlign: 'center',
            }}
          >
            <Typography
              variant="h5"
              sx={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 700,
                color: '#292323',
                mb: 3,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1.25,
                flexDirection: isMobile ? 'column' : 'row',
              }}
            >
              <VerifiedUser sx={{ fontSize: 32, color: '#722F43' }} />
              Trusted Verification &amp; Secure Payments
            </Typography>

            <Grid container spacing={2.5}>
              <Grid item xs={12} md={4}>
                <Box sx={{ p: 2.5, borderRadius: '14px', backgroundColor: '#FAF6F0', height: '100%', border: '1px solid #E8D8D0' }}>
                  <Shield sx={{ fontSize: 38, color: '#722F43', mb: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.75, fontSize: '1.05rem' }}>
                    Protected Transactions
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#77716E' }}>
                    Protected by HTTPS encryption and verified UPI / payment gateway confirmation.
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} md={4}>
                <Box sx={{ p: 2.5, borderRadius: '14px', backgroundColor: '#FAF6F0', height: '100%', border: '1px solid #E8D8D0' }}>
                  <VerifiedUser sx={{ fontSize: 38, color: '#722F43', mb: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.75, fontSize: '1.05rem' }}>
                    Verified Profiles
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#77716E' }}>
                    Profiles and photos undergo manual admin review before full activation.
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} md={4}>
                <Box sx={{ p: 2.5, borderRadius: '14px', backgroundColor: '#FAF6F0', height: '100%', border: '1px solid #E8D8D0' }}>
                  <CreditCard sx={{ fontSize: 38, color: '#722F43', mb: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.75, fontSize: '1.05rem' }}>
                    Payment Options
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#77716E', mb: 1.5 }}>
                    Supported payment methods:
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, flexWrap: 'wrap' }}>
                    {['UPI / QR', 'Visa', 'Mastercard', 'RuPay'].map((type) => (
                      <Chip
                        key={type}
                        label={type}
                        size="small"
                        sx={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #E8D8D0',
                          color: '#292323',
                          fontWeight: 600,
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Container>
      </Box>

      <Footer />

      <Dialog open={promocodeDialogOpen} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, color: '#722F43' }}>
          Apply Promocode
          <IconButton
            aria-label="close"
            onClick={handleCloseDialog}
            sx={{ position: 'absolute', right: 8, top: 8, color: '#77716E' }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, color: '#77716E' }}>
            Enter your promocode for {selectedPlan?.name} to get ₹100 discount
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Promocode"
            fullWidth
            variant="outlined"
            value={promocode}
            onChange={(e) => setPromocode(e.target.value)}
            disabled={isChecking}
          />
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', p: 3, gap: 1.5 }}>
          <Button variant="outlined" onClick={handleCloseDialog} disabled={isChecking} sx={{ borderRadius: '9999px' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleApplyPromocode}
            disabled={!promocode.trim() || isChecking}
            startIcon={isChecking ? <CircularProgress size={18} /> : null}
            sx={{ minWidth: 120, borderRadius: '9999px' }}
          >
            {isChecking ? 'Checking...' : 'Apply'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default MembershipPlans;
