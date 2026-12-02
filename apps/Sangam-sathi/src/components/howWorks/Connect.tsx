import React from 'react';
import { Container, Typography, Box, Chip } from '@mui/material';
import { FaUserEdit, FaUsers, FaComments, FaUserFriends, FaCalendarWeek, FaCalendarAlt, FaCheckCircle } from 'react-icons/fa';
import { useGetDashboardStats } from '../api/Auth';

const Connect = () => {
  const { data: dashboardstats } = useGetDashboardStats();

  const stats = [
    {
      id: 1,
      title: 'Profiles',
      value: `${dashboardstats?.stats?.totalProfiles || 0}`,
      icon: <FaUserFriends />,
      color: '#f8f9fa',
      textColor: '#D4AF37',

    },
    {
      id: 2,
      title: 'This Week',
      value: `${dashboardstats?.stats?.thisWeekRegistrations || 0}`,
      icon: <FaCalendarWeek />,
      color: '#f8f9fa',
      textColor: '#D4AF37',

    },
    {
      id: 3,
      title: 'This Month',
      value: `${dashboardstats?.stats?.thisMonthRegistrations || 0}`,
      icon: <FaCalendarAlt />,
      color: '#f8f9fa',
      textColor: '#D4AF37',

    },
  ];

  const features = [
    {
      id: 1,
      step: '01',
      title: 'Sign Up',
      description: 'Register for free & put up your Matrimony Profile in just a couple of minutes.',
      tag: 'Free & Verified Setup',
      icon: <FaUserEdit />,
    },
    {
      id: 2,
      step: '02',
      title: 'Connect',
      description: 'Browse verified profiles, shortlist favourites & connect with matches you like.',
      tag: 'Smart Match Discovery',
      icon: <FaUsers />,
    },
    {
      id: 3,
      step: '03',
      title: 'Interact',
      description: 'Become a Premium Member & start meaningful conversations with families.',
      tag: 'Direct & Private Connect',
      icon: <FaComments />,
    },
  ];

  return (
    <>
      <Box sx={{
        position: 'relative',
        background: '#F8FAFC',
        py: { xs: 4, sm: 5, md: 8 },
        overflow: 'hidden'
      }}>
        <Container maxWidth="xl" sx={{ fontFamily: "Outfit", position: 'relative', zIndex: 1, px: { xs: 2, sm: 3 } }}>
          <Box sx={{
            background: 'linear-gradient(135deg, #0B192C 0%, #1A365D 100%)',
            borderRadius: { xs: '18px', md: '24px' },
            boxShadow: '0 20px 40px rgba(11, 25, 44, 0.15)',
            p: { xs: 2.5, sm: 4, md: 6 },
            mt: { xs: 2, sm: 3, md: 5 },
            position: 'relative',
            zIndex: 10,
            overflow: 'hidden'
          }}>
            {/* Decorative gold accent */}
            <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, #D4AF37, #FFB200)' }} />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'minmax(220px, 3fr) 9fr' },
                gap: { xs: 2.5, sm: 3, md: 3 },
                alignItems: 'center',
              }}
            >
              <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
                <Typography
                  variant="h3"
                  sx={{
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: { xs: '1.7rem', sm: '2.1rem', md: '2.5rem' },
                    lineHeight: 1.2,
                  }}
                >
                  Platform <span style={{ color: '#D4AF37' }}>Impact</span>
                </Typography>
                <Typography sx={{ color: '#94A3B8', mt: 0.75, fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                  Join our growing community
                </Typography>
              </Box>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
                  gap: { xs: 1.5, sm: 2, md: 3 },
                  width: '100%',
                }}
              >
                {stats.map((stat) => (
                  <Box
                    key={stat.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: { xs: 1.5, sm: 1.5, md: 2 },
                      p: { xs: 1.75, sm: 2 },
                      minWidth: 0,
                      borderRadius: { xs: '14px', md: '16px' },
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      transition: 'transform 0.3s ease',
                      '&:hover': { transform: 'translateY(-4px)', background: 'rgba(255,255,255,0.08)' },
                    }}
                  >
                    <Box
                      sx={{
                        width: { xs: 48, sm: 50, md: 60 },
                        height: { xs: 48, sm: 50, md: 60 },
                        flexShrink: 0,
                        borderRadius: '12px',
                        background: 'rgba(212, 175, 55, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#D4AF37',
                        '& svg': {
                          fontSize: { xs: 24, md: 30 },
                          color: '#D4AF37',
                        },
                      }}
                    >
                      {stat.icon}
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography
                        variant="h4"
                        sx={{
                          color: '#fff',
                          fontWeight: 700,
                          fontSize: { xs: '1.5rem', sm: '1.65rem', md: '2.125rem' },
                          lineHeight: 1.15,
                        }}
                      >
                        {stat.value}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: '#94A3B8',
                          fontSize: { xs: '0.85rem', sm: '0.875rem' },
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {stat.title}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* How it Works Section */}
      <Box
        sx={{
          py: { xs: 6, sm: 8, md: 10 },
          background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
          position: 'relative',
        }}
      >
        <Container maxWidth="lg" sx={{ fontFamily: 'Outfit', px: { xs: 2, sm: 3 } }}>
          <Box sx={{ textAlign: 'center', mb: { xs: 4, sm: 5, md: 7 } }}>
            <Chip
              label="SIMPLE 3-STEP PROCESS"
              size="small"
              sx={{
                fontWeight: 800,
                fontSize: { xs: '0.7rem', sm: '0.75rem' },
                letterSpacing: '1.5px',
                background: 'rgba(212, 175, 55, 0.14)',
                color: '#9A7209',
                border: '1px solid rgba(212, 175, 55, 0.4)',
                borderRadius: '999px',
                px: 1.5,
                py: 0.5,
                mb: 1.75,
              }}
            />
            <Typography
              variant="h3"
              sx={{
                color: '#0F172A',
                fontWeight: 800,
                fontSize: { xs: '1.9rem', sm: '2.5rem', md: '3.1rem' },
                lineHeight: 1.2,
                letterSpacing: '-0.4px',
              }}
            >
              Find your{' '}
              <Box component="span" sx={{ color: '#0B192C', position: 'relative', display: 'inline-block' }}>
                Special Someone
                <Box
                  sx={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: -4,
                    height: '4px',
                    borderRadius: 2,
                    background: 'linear-gradient(90deg, #D4AF37, #FFB200)',
                  }}
                />
              </Box>
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: '#64748B',
                mt: 2.25,
                maxWidth: 580,
                mx: 'auto',
                fontSize: { xs: '0.92rem', sm: '1.05rem' },
                lineHeight: 1.6,
              }}
            >
              Start your journey from creating a trusted profile to connecting with your ideal life partner.
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
              gap: { xs: 2.5, sm: 3, md: 3.5 },
              position: 'relative',
            }}
          >
            {features.map((feature) => (
              <Box
                key={feature.id}
                sx={{
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: '20px',
                  background: '#FFFFFF',
                  border: '1px solid rgba(11, 25, 44, 0.08)',
                  boxShadow: '0 10px 30px rgba(11, 25, 44, 0.06)',
                  p: { xs: 2.75, sm: 3.5 },
                  display: 'flex',
                  flexDirection: 'column',
                  textAlign: 'left',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-6px)',
                    boxShadow: '0 20px 40px rgba(11, 25, 44, 0.12)',
                    borderColor: 'rgba(212, 175, 55, 0.7)',
                  },
                }}
              >
                {/* Top Accent Strip */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: 'linear-gradient(90deg, #0B192C 0%, #D4AF37 100%)',
                  }}
                />

                {/* Watermark Step Number */}
                <Typography
                  aria-hidden
                  sx={{
                    position: 'absolute',
                    top: 12,
                    right: 20,
                    fontSize: { xs: '4rem', sm: '4.5rem' },
                    fontWeight: 900,
                    color: 'rgba(212, 175, 55, 0.13)',
                    lineHeight: 1,
                    userSelect: 'none',
                    pointerEvents: 'none',
                  }}
                >
                  {feature.step}
                </Typography>

                {/* Icon + Step Pill */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 2.5,
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  <Box
                    sx={{
                      width: { xs: 56, sm: 62 },
                      height: { xs: 56, sm: 62 },
                      flexShrink: 0,
                      borderRadius: '16px',
                      background: 'linear-gradient(135deg, #0B192C 0%, #1A365D 100%)',
                      border: '1.5px solid rgba(212, 175, 55, 0.45)',
                      boxShadow: '0 8px 20px rgba(11, 25, 44, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      '& svg': {
                        fontSize: { xs: 25, sm: 28 },
                        color: '#D4AF37',
                      },
                    }}
                  >
                    {feature.icon}
                  </Box>

                  <Chip
                    label={`STEP ${feature.step}`}
                    size="small"
                    sx={{
                      backgroundColor: 'rgba(11, 25, 44, 0.06)',
                      color: '#0B192C',
                      fontWeight: 800,
                      fontSize: '0.72rem',
                      letterSpacing: '0.8px',
                      borderRadius: '999px',
                      border: '1px solid rgba(11, 25, 44, 0.1)',
                    }}
                  />
                </Box>

                {/* Title & Description */}
                <Typography
                  variant="h5"
                  sx={{
                    color: '#0F172A',
                    fontWeight: 800,
                    mb: 1,
                    fontSize: { xs: '1.25rem', sm: '1.4rem' },
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  {feature.title}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: '#64748B',
                    lineHeight: 1.65,
                    fontSize: { xs: '0.92rem', sm: '0.98rem' },
                    flex: 1,
                    mb: 2.5,
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  {feature.description}
                </Typography>

                {/* Footer Tag */}
                <Box
                  sx={{
                    pt: 1.75,
                    borderTop: '1px solid rgba(11, 25, 44, 0.07)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    color: '#0B192C',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    position: 'relative',
                    zIndex: 1,
                    '& svg': { color: '#D4AF37', fontSize: 14, flexShrink: 0 },
                  }}
                >
                  <FaCheckCircle />
                  <span>{feature.tag}</span>
                </Box>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>
    </>
  );
}

export default Connect;