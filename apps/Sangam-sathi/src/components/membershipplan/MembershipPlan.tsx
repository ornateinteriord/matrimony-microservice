import React from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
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
  CheckCircle,
  Star,
  Favorite,
  Lock,
  Public,
  PhoneAndroid
} from '@mui/icons-material';
import Navbar from '../navbar/Navbar';
import Footer from '../footer/Footer';
import { membershipOptions } from "../../assets/memberShipOptions/MemberShipPlans";
import { useNavigate } from 'react-router-dom';
import { PremiumCrestBadge } from "../common/SangamGraphics";



const MembershipPlans = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();


  const benefits = [
    { icon: <Star color="primary" />, text: 'Premium quality matches' },
    { icon: <Favorite color="error" />, text: 'Higher response rates' },
    { icon: <Lock color="warning" />, text: 'Enhanced privacy controls' },
    { icon: <Public color="info" />, text: 'Nationwide reach' },
    { icon: <PhoneAndroid color="success" />, text: 'Dedicated mobile app' }
  ];

  const handlePlanSelection = (planName) => {
    const planRoles = {
      'PREMIUM MEMBERSHIP': 'PremiumUser',
      'SILVER MEMBERSHIP': 'SilverUser'
    };

    const planType = planRoles[planName] || 'FreeUser';
    navigate(`/register?type=${planType}`);
  };

  return (
    <>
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
              background: 'linear-gradient(90deg, #0B192C, #D4AF37)',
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
            <Box sx={{ minWidth: 0, order: { xs: 2, md: 1 } }}>
              <Paper
                elevation={3}
                sx={{
                  mt: isMobile ? 2 : { xs: 0, md: 6 },
                  p: { xs: 2.5, sm: 3.5 },
                  borderRadius: 3,
                  background: 'linear-gradient(145deg, #ffffff, #fdf8ed)',
                  borderLeft: '6px solid #D4AF37',
                  height: '100%',
                }}
              >
                <Typography
                  sx={{
                    fontSize: isMobile ? "18px" : "23px",
                    mb: 0,
                    fontWeight: 500,
                    color: '#0B192C',
                    textAlign: 'left',
                  }}
                >
                  Why Choose Our Membership?
                </Typography>

                <List>
                  {benefits.map((item, index) => (
                    <ListItem key={index} sx={{ px: 0 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                      <Typography variant="body1" color='#000'>{item.text}</Typography>
                    </ListItem>
                  ))}
                </List>

                <Divider sx={{ height: '1px', my: isMobile ? 1 : 1 }} />

                <Typography variant="body1" sx={{ mb: 2, textAlign: 'start', color: '#000' }}>
                  Our membership plans are designed to help you find your perfect match with premium features and exclusive benefits.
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
            <Box sx={{ minWidth: 0, order: { xs: 1, md: 2 } }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: isMobile ? 'center' : 'flex-start',
                  gap: 1.5,
                  mb: 2,
                }}
              >
                <PremiumCrestBadge size={44} />
                <Typography
                  variant="h4"
                  component="h2"
                  sx={{
                    textAlign: isMobile ? 'center' : 'left',
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: isMobile ? "28px" : "34px",
                    fontWeight: 800,
                    letterSpacing: "0.01em",
                    textTransform: 'capitalize',
                    background: 'linear-gradient(120deg, #0B192C 0%, #B4233C 52%, #D4AF37 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  Membership Plans
                </Typography>
              </Box>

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
                              color: 'white',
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


          {/* Trust and Security Section */}
          <Box sx={{
            mt: isMobile ? 4 : 8,
            textAlign: 'center',
            bgcolor: 'Background.paper',
            p: 4,
            borderRadius: 3,
            boxShadow: 2,
            border: `1px solid ${theme.palette.divider}`
          }}>
            <Typography
              variant="h5"
              sx={{
                mb: isMobile ? 0 : 3,
                fontWeight: 500,
                color: '#000',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                flexDirection: { xs: 'column', sm: 'row' },
                textAlign: 'center',
              }}
            >
              <VerifiedUser sx={{ fontSize: 40, color: '#0B192C' }} />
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
                <Shield sx={{ fontSize: 50, color: "#0B192C", mb: 1 }} />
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
                <VerifiedUser sx={{ fontSize: 50, color: '#0B192C', mb: 2 }} />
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
                <CreditCard sx={{ fontSize: 50, color: '#0B192C', mb: 2 }} />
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
              </Box>
            </Box>

          </Box>
        </Box>
      </Box>
      <Footer />
    </>
  );
};

export default MembershipPlans;