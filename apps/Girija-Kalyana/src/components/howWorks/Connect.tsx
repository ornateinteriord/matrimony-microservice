import React from "react";
import {
  Container,
  Typography,
  Grid,
  Box,
  Card,
  CardContent,
  Chip,
} from "@mui/material";
import {
  FaUserFriends,
  FaCalendarWeek,
  FaCalendarAlt,
  FaUserEdit,
  FaUsers,
  FaComments,
  FaCheckCircle,
} from "react-icons/fa";
import { useGetDashboardStats } from "../api/Auth";

const Connect = () => {
  const { data: dashboardstats } = useGetDashboardStats();

  const stats = [
    {
      id: 1,
      badge: "VERIFIED COMMUNITY",
      title: "Total Verified Profiles",
      value: `${dashboardstats?.stats?.totalProfiles || 0}`,
      subtext: "100% ID & Horoscope Checked",
      icon: <FaUserFriends size={28} color="#ffffff" />,
      accent: "#800000",
    },
    {
      id: 2,
      badge: "GROWING RAPIDLY",
      title: "New This Week",
      value: `${dashboardstats?.stats?.thisWeekRegistrations || 0}`,
      subtext: "Fresh Weekly Registrations",
      icon: <FaCalendarWeek size={28} color="#ffffff" />,
      accent: "#800000",
    },
    {
      id: 3,
      badge: "RECENT ADDITIONS",
      title: "New This Month",
      value: `${dashboardstats?.stats?.thisMonthRegistrations || 0}`,
      subtext: "Active Brides & Grooms",
      icon: <FaCalendarAlt size={28} color="#ffffff" />,
      accent: "#800000",
    },
  ];

  const steps = [
    {
      step: "01",
      title: "Create Free Profile",
      description:
        "Register in under 2 minutes. Add family roots, educational background, horoscope & partner expectations.",
      tag: "100% Free & Confidential",
      icon: <FaUserEdit size={30} color="#ffffff" />,
    },
    {
      step: "02",
      title: "Discover Verified Matches",
      description:
        "Filter and browse thousands of government ID-verified brides & grooms from your community, sub-caste, and city.",
      tag: "100% ID Verified",
      icon: <FaUsers size={30} color="#ffffff" />,
    },
    {
      step: "03",
      title: "Connect & Marry",
      description:
        "Express interests, compare Kundali / horoscope compatibility, connect with families, and take the auspicious step forward.",
      tag: "Sacred Compatibility",
      icon: <FaComments size={30} color="#ffffff" />,
    },
  ];

  return (
    <Box
      sx={{
        background: "linear-gradient(180deg, #FFFFFF 0%, #FAF8F2 50%, #F5EFE1 100%)",
        py: { xs: 7, md: 10 },
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* SECTION 1: Platform Statistics */}
      <Container maxWidth="lg" sx={{ mb: { xs: 8, md: 12 } }}>
        <Box sx={{ textAlign: "center", mb: { xs: 5, md: 7 } }}>
          <Chip
            label="PROVEN EXCELLENCE & TRUST"
            size="small"
            sx={{
              fontWeight: 800,
              fontSize: "0.74rem",
              letterSpacing: "1.2px",
              background: "linear-gradient(135deg, rgba(212, 175, 55, 0.22) 0%, rgba(128, 0, 0, 0.1) 100%)",
              color: "#800000",
              border: "1.5px solid rgba(212, 175, 55, 0.5)",
              borderRadius: "20px",
              px: 1.8,
              py: 0.6,
              mb: 2,
              boxShadow: "0 2px 10px rgba(212, 175, 55, 0.15)",
            }}
          />
          <Typography
            variant="h3"
            sx={{
              fontWeight: 900,
              fontSize: { xs: "2rem", sm: "2.5rem", md: "2.85rem" },
              color: "#660000",
              letterSpacing: "-0.5px",
              mb: 1.5,
              fontFamily: "'Outfit', sans-serif",
            }}
          >
            Why Families Trust Girija Kalyana
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: "#64748B",
              fontSize: { xs: "0.95rem", sm: "1.08rem" },
              maxWidth: 640,
              mx: "auto",
              lineHeight: 1.6,
            }}
          >
            Transparent, real-time metrics of verified brides and grooms actively seeking auspicious lifelong matches across Karnataka.
          </Typography>
        </Box>

        <Grid container spacing={{ xs: 3, md: 4 }} justifyContent="center">
          {stats.map((stat) => (
            <Grid item xs={12} sm={6} md={4} key={stat.id}>
              <Card
                sx={{
                  height: "100%",
                  borderRadius: "24px",
                  background: "linear-gradient(145deg, #FFFFFF 0%, #FFFDF9 100%)",
                  border: "1.5px solid rgba(212, 175, 55, 0.28)",
                  boxShadow: "0 10px 30px -5px rgba(128, 0, 0, 0.07), 0 4px 12px rgba(0, 0, 0, 0.03)",
                  transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
                  position: "relative",
                  overflow: "hidden",
                  "&:hover": {
                    transform: "translateY(-8px)",
                    boxShadow: "0 22px 45px -8px rgba(128, 0, 0, 0.18)",
                    borderColor: "#D4AF37",
                  },
                }}
              >
                {/* Subtle top gold accent line */}
                <Box
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "4px",
                    background: "linear-gradient(90deg, #800000 0%, #D4AF37 50%, #800000 100%)",
                  }}
                />

                <CardContent
                  sx={{
                    p: { xs: 3.5, sm: 4.5 },
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                  }}
                >
                  {/* Category Pill */}
                  <Chip
                    label={stat.badge}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: "0.68rem",
                      fontWeight: 800,
                      letterSpacing: "0.6px",
                      backgroundColor: "rgba(128, 0, 0, 0.06)",
                      color: "#800000",
                      borderRadius: "12px",
                      mb: 2.5,
                      border: "1px solid rgba(128, 0, 0, 0.12)",
                    }}
                  />

                  {/* Luxury 3D Icon Pod */}
                  <Box
                    sx={{
                      width: 72,
                      height: 72,
                      borderRadius: "22px",
                      background: "linear-gradient(135deg, #800000 0%, #991B1B 60%, #AA141C 100%)",
                      border: "2px solid #FFFFFF",
                      outline: "2.5px solid #D4AF37",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 2.5,
                      boxShadow: "0 8px 24px rgba(128, 0, 0, 0.25)",
                    }}
                  >
                    {stat.icon}
                  </Box>

                  {/* Stat Number with Rich Gradient */}
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 900,
                      fontSize: { xs: "2.4rem", sm: "3rem" },
                      lineHeight: 1.05,
                      mb: 1,
                      background: "linear-gradient(135deg, #660000 0%, #991B1B 70%, #D4AF37 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      letterSpacing: "-1px",
                    }}
                  >
                    {stat.value}
                  </Typography>

                  {/* Stat Title */}
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 800,
                      color: "#1E1B18",
                      fontSize: { xs: "1.08rem", sm: "1.15rem" },
                      mb: 0.75,
                    }}
                  >
                    {stat.title}
                  </Typography>

                  {/* Stat Subtext */}
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#64748B",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                    }}
                  >
                    <FaCheckCircle size={13} color="#D4AF37" />
                    {stat.subtext}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* SECTION 2: Find your Special Someone */}
      <Container maxWidth="lg">
        <Box sx={{ textAlign: "center", mb: { xs: 4, md: 6 } }}>
          <Chip
            label="EASY & SACRED STEPS"
            size="small"
            sx={{
              fontWeight: 800,
              fontSize: "0.72rem",
              letterSpacing: "1.2px",
              background: "linear-gradient(135deg, #D4AF37 0%, #B45309 100%)",
              color: "#ffffff",
              borderRadius: "16px",
              px: 1.5,
              py: 0.5,
              mb: 1.5,
              boxShadow: "0 2px 10px rgba(212, 175, 55, 0.35)",
            }}
          />
          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "1.85rem", sm: "2.3rem", md: "2.6rem" },
              color: "#800000",
              letterSpacing: "-0.5px",
              mb: 1.25,
            }}
          >
            Find Your Soulmate in 3 Easy Steps
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: "#64748B",
              fontSize: { xs: "0.92rem", sm: "1.05rem" },
              maxWidth: 620,
              mx: "auto",
            }}
          >
            A sacred and seamless matchmaking experience blending traditional values with modern convenience.
          </Typography>
        </Box>

        <Grid container spacing={{ xs: 3, md: 4 }} justifyContent="center">
          {steps.map((item) => (
            <Grid item xs={12} md={4} key={item.step}>
              <Card
                sx={{
                  height: "100%",
                  borderRadius: "24px",
                  background: "linear-gradient(145deg, #FFFFFF 0%, #FFFDF9 100%)",
                  border: "1.5px solid rgba(212, 175, 55, 0.28)",
                  boxShadow: "0 10px 30px -5px rgba(128, 0, 0, 0.07), 0 4px 12px rgba(0, 0, 0, 0.03)",
                  position: "relative",
                  overflow: "hidden",
                  transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
                  "&:hover": {
                    transform: "translateY(-8px)",
                    boxShadow: "0 22px 45px -8px rgba(128, 0, 0, 0.18)",
                    borderColor: "#D4AF37",
                  },
                }}
              >
                {/* Large Background Watermark Number */}
                <Typography
                  sx={{
                    position: "absolute",
                    top: 10,
                    right: 20,
                    fontSize: "5.5rem",
                    fontWeight: 900,
                    color: "rgba(212, 175, 55, 0.12)",
                    fontFamily: "'Outfit', sans-serif",
                    lineHeight: 1,
                    userSelect: "none",
                    pointerEvents: "none",
                  }}
                >
                  {item.step}
                </Typography>

                <CardContent sx={{ p: { xs: 3.5, sm: 4.5 }, position: "relative", zIndex: 1 }}>
                  {/* Step Header with Pill */}
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
                    <Box
                      sx={{
                        width: 68,
                        height: 68,
                        borderRadius: "20px",
                        background: "linear-gradient(135deg, #D4AF37 0%, #B38F26 50%, #8A6805 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 8px 22px rgba(212, 175, 55, 0.35)",
                        border: "2.5px solid #ffffff",
                      }}
                    >
                      {item.icon}
                    </Box>

                    <Chip
                      label={`STEP ${item.step}`}
                      size="small"
                      sx={{
                        background: "linear-gradient(135deg, #800000 0%, #A51D24 100%)",
                        color: "#FFF5E1",
                        fontWeight: 800,
                        fontSize: "0.76rem",
                        borderRadius: "14px",
                        px: 1.5,
                        height: 26,
                        boxShadow: "0 2px 8px rgba(128, 0, 0, 0.25)",
                      }}
                    />
                  </Box>

                  {/* Step Title */}
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 900,
                      color: "#1E1B18",
                      fontSize: { xs: "1.28rem", sm: "1.38rem" },
                      mb: 1.25,
                      lineHeight: 1.3,
                    }}
                  >
                    {item.title}
                  </Typography>

                  {/* Step Description */}
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#64748B",
                      fontSize: "0.92rem",
                      lineHeight: 1.65,
                      mb: 3,
                    }}
                  >
                    {item.description}
                  </Typography>

                  {/* Step Trust Tag Pill */}
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.8,
                      p: "6px 14px",
                      borderRadius: "14px",
                      backgroundColor: "rgba(212, 175, 55, 0.1)",
                      border: "1px solid rgba(212, 175, 55, 0.3)",
                    }}
                  >
                    <FaCheckCircle size={14} color="#B38F26" />
                    <Typography
                      variant="caption"
                      sx={{
                        color: "#800000",
                        fontWeight: 800,
                        fontSize: "0.8rem",
                        letterSpacing: "0.3px",
                      }}
                    >
                      {item.tag}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default Connect;
