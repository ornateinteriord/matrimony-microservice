import React from 'react';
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
  ListItemIcon
} from '@mui/material';
import {
  CreditCard,
  Shield,
  VerifiedUser,
  Star,
  Favorite,
  Lock,
  Public,
  PhoneAndroid
} from '@mui/icons-material';
import Navbar from '../navbar/Navbar';
import Footer from '../footer/Footer';
import SEOHead from '../common/SEOHead';
import { useNavigate } from 'react-router-dom';



const MembershipPlans = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();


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
    navigate(`/register?type=${planType}`);
  };

  return (
    <>
      <SEOHead
        title="Membership Plans"
        description="Compare Girija Kalyana Free, Silver, and Premium matrimonial membership plans with transparent pricing and referral promocode discounts."
        canonicalUrl="https://girijakalyana.com/membership"
      />
      <Navbar />
      <Box sx={{
        background: '#ffff',
        minHeight: '100vh',
        py: isMobile ? 5.5 : 6,
        overflowX: 'clip',
      }}>
        <Box sx={{ width: '100%', p: { xs: 2, sm: 3 }, maxWidth: 1320, mx: 'auto' }}>
          <Typography
            component="h4"
            sx={{
              fontSize: isMobile ? "28px" : "40px",
              textAlign: 'left',
              mt: 1,
              mb: isMobile ? 1 : 3,
              fontWeight: 500,
              color: theme.palette.primary.main,
              background: 'linear-gradient(90deg, #881337, #D4AF37)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            Find Your Perfect Match
          </Typography>
          <Divider sx={{
            height: '1px', my: 1
          }} />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 2fr)' },
              gap: { xs: 2.5, md: 3.5 },
              mt: 0,
              width: '100%',
            }}
          >
            {/* Left Side - Description Container */}
            <Box sx={{ minWidth: 0 }}>
              <Paper
                elevation={0}
                sx={{
                  mt: isMobile ? 2 : { xs: 0, md: 6 },
                  p: { xs: 2.5, sm: 3.5 },
                  borderRadius: 3,
                  background: 'linear-gradient(145deg, #ffffff, #fdf8ed)',
                  borderLeft: '6px solid #D4AF37',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Typography
                  variant="h5"
                  sx={{
                    fontSize: isMobile ? "18px" : "23px",
                    mb: 0,
                    fontWeight: 500,
                    color: '#881337',
                    textAlign: 'left',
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
                    borderRadius: 2,
                    bgcolor: '#fdf8ed',
                    border: '1px dashed #D4AF37',
                  }}
                >
                  <Typography variant="body2" color='#000'>
                    "Join thousands of happy couples who found their life partners through our platform."
                  </Typography>
                </Box>
              </Paper>
            </Box>

            {/* Right Side - Membership Plans */}
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h4"
                component="h2"
                sx={{
                  textAlign: isMobile ? 'center' : 'left',
                  fontSize: isMobile ? "27px" : "30px",
                  mb: 2,
                  fontWeight: 500,
                  color: theme.palette.text.secondary,
                  textTransform: 'capitalize'
                }}
              >
                Membership Plans
              </Typography>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
                  gap: 2.5,
                  width: '100%',
                }}
              >
                {membershipOptions.map((plan, index) => (
                  <Box key={index} sx={{ minWidth: 0 }}>
                    <Card
                      sx={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        boxShadow: 4,
                        border: 'none',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-5px)',
                          boxShadow: 8,
                        },
                        background: plan.gradient,
                        color: 'white',
                        borderRadius: 3,
                        overflow: 'hidden',
                        position: 'relative',
                        '&:before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: 4,
                          background: 'rgba(255,255,255,0.3)',
                        },
                      }}
                    >
                      <CardContent
                        sx={{
                          flexGrow: 1,
                          position: 'relative',
                          zIndex: 1,
                        }}
                      >
                        <Box
                          sx={{
                            position: 'absolute',
                            top: isMobile ? 55 : 16,
                            right: 16,
                            bgcolor: 'rgba(255,255,255,0.2)',
                            color: 'white',
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 1,
                            fontSize: '0.75rem',
                            fontWeight: 500,
                          }}
                        >
                          {plan.discount}
                        </Box>

                        <Typography
                          variant="h5"
                          component="h3"
                          sx={{
                            fontWeight: 500,
                            mb: 1,
                            color: 'white',
                          }}
                        >
                          {plan.name}
                        </Typography>

                        <Box sx={{ display: 'flex', alignItems: 'baseline', mb: 2 }}>
                          <Typography
                            variant="h3"
                            component="div"
                            sx={{
                              fontWeight: 800,
                              mr: 2,
                            }}
                          >
                            {plan.discountedPrice}
                          </Typography>
                          <Typography
                            variant="body1"
                            sx={{
                              textDecoration: 'line-through',
                              opacity: 0.8,
                              color: '#fff'
                            }}
                          >
                            {plan.originalPrice}
                          </Typography>
                        </Box>

                        <Divider
                          sx={{
                            height: '1px',
                            my: 2,
                            bgcolor: 'rgba(255,255,255,0.3)',
                          }}
                        />

                        <List
                          dense
                          sx={{
                            mb: 1,
                            '& li': {
                              px: 0,
                              py: 0.5,
                            },
                          }}
                        >
                          {plan.features.map((feature, i) => (
                            <ListItem
                              key={i}
                              sx={{
                                display: 'flex',
                                alignItems: 'flex-start',
                              }}
                            >
                              <CheckCircle
                                sx={{
                                  fontSize: 18,
                                  mr: 1.5,
                                  mt: '2px',
                                }}
                              />
                              <Typography variant="body2" sx={{ color: '#fff' }}>{feature}</Typography>
                            </ListItem>
                          ))}
                        </List>

                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 500,
                            mb: 1,
                            opacity: 0.9,
                          }}
                        >
                          Validity: {plan.duration}
                        </Typography>

                        <Button
                          variant="contained"
                          fullWidth
                          size="large"
                          sx={{
                            bgcolor: 'white',
                            color: plan.color,
                            '&:hover': {
                              bgcolor: 'rgba(255,255,255,0.9)',
                            },
                            py: 1.5,
                            fontWeight: 700,
                            borderRadius: 2,
                            boxShadow: 2,
                          }}
                          onClick={() => handlePlanSelection(plan.name)}
                        >
                          Get Started
                        </Button>

                        <Typography
                          variant="body2"
                          sx={{
                            mt: 2,
                            textAlign: 'center',
                            opacity: 0.8,
                            color: '#fff'
                          }}
                        >
                          Have Promocode? Get ₹100 discount
                        </Typography>
                      </CardContent>
                    </Card>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>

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
              <VerifiedUser sx={{ fontSize: 40, color: '#881337' }} />
              Trusted By Thousands of Users
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
                gap: 2.5,
                mt: { xs: 2, sm: 4 },
                width: '100%',
              }}
            >
              {/* Secure Payment */}
              <Box
                sx={{
                  p: 3,
                  borderRadius: 2,
                  bgcolor: '#fdf8ed',
                  minWidth: 0,
                }}
              >
                <Shield sx={{ fontSize: 50, color: "#881337", mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 500, mb: 1, }}>
                  Secure Payment
                </Typography>
                <Typography variant="body2" color='#000'>
                  Your information is protected by 256-bit SSL encryption and secure payment gateways.
                </Typography>
              </Box>

              {/* Verified Profiles */}
              <Box
                sx={{
                  p: 3,
                  borderRadius: 2,
                  bgcolor: '#fdf8ed',
                  minWidth: 0,
                }}
              >
                <VerifiedUser sx={{ fontSize: 50, color: '#881337', mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 500, mb: 1, color: '#000' }}>
                  Verified Profiles
                </Typography>
                <Typography variant="body2" color='#000'>
                  Every profile undergoes strict verification to ensure authenticity.
                </Typography>
              </Box>

              {/* Payment Options */}
              <Box
                sx={{
                  p: 3,
                  borderRadius: 2,
                  bgcolor: '#fdf8ed',
                  minWidth: 0,
                }}
              >
                <CreditCard sx={{ fontSize: 50, color: '#881337', mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 500, mb: 1, color: '#000' }}>
                  Payment Options
                </Typography>
                <Typography variant="body2" sx={{ mb: 1.5, color: '#000' }}>
                  We accept all major payment methods:
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
                  {['Visa', 'Mastercard', 'Amex', 'UPI'].map((type, i) => (
                    <Box
                      key={i}
                      sx={{
                        px: 2,
                        py: 0.5,
                        border: '1px solid #ccc',
                        borderRadius: 1,
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        color: '#555',
                        bgcolor: '#fff',
                      }}
                    >
                      {type}
                    </Box>
                  ))}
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
    </>
  );
};

export default MembershipPlans;
