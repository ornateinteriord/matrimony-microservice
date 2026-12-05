import React from "react";
import { Container, Typography, Grid, Box, Card, CardContent, Chip } from "@mui/material";
import {
  FaUserFriends,
  FaCalendarWeek,
  FaCalendarAlt,
  FaUserEdit,
  FaUsers,
  FaComments,
  FaCheckCircle,
  FaShieldAlt,
  FaEyeSlash,
  FaHandshake,
  FaStar,
} from "react-icons/fa";
import { useGetDashboardStats } from "../api/Auth";
import OrnamentalDivider from "../UI/OrnamentalDivider";

const Connect = () => {
  const { data: dashboardstats } = useGetDashboardStats();

  const stats = [
    {
      id: 1,
      badge: "VERIFIED COMMUNITY",
      title: "Total Verified Profiles",
      value: `${dashboardstats?.stats?.totalProfiles ?? 0}`,
      subtext: "Admin-reviewed member profiles",
      icon: <FaUserFriends size={24} color="#FAF6F0" />,
    },
    {
      id: 2,
      badge: "ACTIVE GROWTH",
      title: "New This Week",
      value: `${dashboardstats?.stats?.thisWeekRegistrations ?? 0}`,
      subtext: "Fresh weekly registrations",
      icon: <FaCalendarWeek size={24} color="#FAF6F0" />,
    },
    {
      id: 3,
      badge: "RECENT ADDITIONS",
      title: "New This Month",
      value: `${dashboardstats?.stats?.thisMonthRegistrations ?? 0}`,
      subtext: "Active brides & grooms",
      icon: <FaCalendarAlt size={24} color="#FAF6F0" />,
    },
  ];

  const platformAdvantages = [
    {
      icon: <FaShieldAlt size={20} color="#722F43" />,
      title: "Verified Identities & Photos",
      desc: "Every new account and profile photograph undergoes manual review before activation.",
    },
    {
      icon: <FaEyeSlash size={20} color="#722F43" />,
      title: "Granular Photo Privacy",
      desc: "Choose whether your photos are visible to all members, premium members, or only accepted requests.",
    },
    {
      icon: <FaStar size={20} color="#722F43" />,
      title: "Cultural & Horoscope Fit",
      desc: "Record Gotra, Rashi, Nakshatra, community, and family preferences for compatible matches.",
    },
    {
      icon: <FaHandshake size={20} color="#722F43" />,
      title: "Transparent & Guided Support",
      desc: "Dedicated assistance and DPDP Act 2023 compliant privacy practices for families.",
    },
  ];

  const steps = [
    {
      step: "01",
      title: "Create Free Profile",
      description:
        "Register in minutes with personal details, family background, horoscope, and partner expectations.",
      tag: "Free & Confidential",
      icon: <FaUserEdit size={24} color="#FFFFFF" />,
    },
    {
      step: "02",
      title: "Discover Verified Matches",
      description:
        "Browse and filter real verified brides and grooms by community, city, education, and preferences.",
      tag: "Smart Match Filters",
      icon: <FaUsers size={24} color="#FFFFFF" />,
    },
    {
      step: "03",
      title: "Express Interest & Connect",
      description:
        "Send interest requests, review family and horoscope details, and take the auspicious step forward.",
      tag: "Meaningful Connections",
      icon: <FaComments size={24} color="#FFFFFF" />,
    },
  ];

  return (
    <Box
      component="section"
      sx={{
        backgroundColor: "#FAF6F0",
        py: { xs: 6, md: 9 },
        position: "relative",
      }}
    >
      {/* SECTION 1: Why Choose Girija Kalyana + Live Stats */}
      <Container maxWidth="lg" sx={{ mb: { xs: 7, md: 10 } }}>
        <Box sx={{ textAlign: "center", mb: { xs: 4, md: 6 } }}>
          <Chip
            label="WHY CHOOSE GIRIJA KALYANA"
            size="small"
            sx={{
              fontWeight: 700,
              fontSize: "0.72rem",
              letterSpacing: "0.1em",
              backgroundColor: "rgba(196, 154, 85, 0.16)",
              color: "#722F43",
              border: "1px solid rgba(196, 154, 85, 0.45)",
              borderRadius: "9999px",
              px: 1.5,
              mb: 1.5,
            }}
          />
          <Typography
            variant="h3"
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              fontSize: { xs: "1.85rem", sm: "2.35rem", md: "2.75rem" },
              color: "#292323",
              mb: 1,
            }}
          >
            Why Families Trust Girija Kalyana
          </Typography>
          <OrnamentalDivider width={220} sx={{ my: 1 }} />
          <Typography
            variant="body1"
            sx={{
              color: "#77716E",
              fontSize: { xs: "0.94rem", sm: "1.05rem" },
              maxWidth: 640,
              mx: "auto",
              lineHeight: 1.65,
            }}
          >
            Real-time community metrics and thoughtful safeguards built for families seeking a lifelong bond.
          </Typography>
        </Box>

        {/* Live Metrics Cards */}
        <Grid container spacing={{ xs: 2.5, md: 3.5 }} justifyContent="center" sx={{ mb: 5 }}>
          {stats.map((stat) => (
            <Grid item xs={12} sm={6} md={4} key={stat.id}>
              <Card
                className="gk-ornate-card"
                sx={{
                  height: "100%",
                  borderRadius: "18px",
                  border: "1px solid rgba(196, 154, 85, 0.36)",
                  backgroundColor: "#FFFFFF",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    height: 4,
                    width: "100%",
                    background: "linear-gradient(90deg, #722F43 0%, #C49A55 50%, #722F43 100%)",
                  }}
                />
                <CardContent
                  sx={{
                    p: { xs: 3, sm: 3.5 },
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                  }}
                >
                  <Chip
                    label={stat.badge}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      letterSpacing: "0.06em",
                      backgroundColor: "rgba(114, 47, 67, 0.08)",
                      color: "#722F43",
                      borderRadius: "9999px",
                      mb: 2,
                    }}
                  />

                  <Box
                    sx={{
                      width: 60,
                      height: 60,
                      borderRadius: "16px",
                      backgroundColor: "#722F43",
                      border: "1.5px solid #C49A55",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 2,
                    }}
                  >
                    {stat.icon}
                  </Box>

                  <Typography
                    sx={{
                      fontFamily: "'Playfair Display', Georgia, serif",
                      fontWeight: 700,
                      fontSize: { xs: "2.2rem", sm: "2.65rem" },
                      lineHeight: 1.1,
                      color: "#722F43",
                      mb: 0.75,
                    }}
                  >
                    {stat.value}
                  </Typography>

                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      color: "#292323",
                      fontSize: "1.05rem",
                      mb: 0.5,
                    }}
                  >
                    {stat.title}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      color: "#77716E",
                      fontSize: "0.85rem",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.75,
                    }}
                  >
                    <FaCheckCircle size={13} color="#C49A55" />
                    {stat.subtext}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Genuine Platform Benefits Grid */}
        <Box
          sx={{
            backgroundColor: "#E8D8D0",
            borderRadius: "20px",
            border: "1px solid rgba(196, 154, 85, 0.35)",
            p: { xs: 2.5, sm: 3.5, md: 4 },
          }}
        >
          <Grid container spacing={2.5}>
            {platformAdvantages.map((adv) => (
              <Grid item xs={12} sm={6} md={3} key={adv.title}>
                <Box
                  sx={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "14px",
                    p: 2.5,
                    height: "100%",
                    border: "1px solid rgba(114, 47, 67, 0.1)",
                  }}
                >
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      borderRadius: "10px",
                      backgroundColor: "#FAF6F0",
                      border: "1px solid rgba(196, 154, 85, 0.45)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 1.5,
                    }}
                  >
                    {adv.icon}
                  </Box>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, color: "#292323", mb: 0.6, fontSize: "0.98rem" }}
                  >
                    {adv.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#77716E", fontSize: "0.85rem", lineHeight: 1.55 }}>
                    {adv.desc}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>

      {/* SECTION 2: How It Works */}
      <Container maxWidth="lg">
        <Box sx={{ textAlign: "center", mb: { xs: 4, md: 5.5 } }}>
          <Chip
            label="HOW IT WORKS"
            size="small"
            sx={{
              fontWeight: 700,
              fontSize: "0.72rem",
              letterSpacing: "0.1em",
              backgroundColor: "#722F43",
              color: "#FAF6F0",
              borderRadius: "9999px",
              px: 1.5,
              mb: 1.5,
            }}
          />
          <Typography
            variant="h3"
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              fontSize: { xs: "1.8rem", sm: "2.25rem", md: "2.6rem" },
              color: "#292323",
              mb: 1,
            }}
          >
            Your Journey in 3 Simple Steps
          </Typography>
          <OrnamentalDivider width={200} sx={{ my: 1 }} />
          <Typography
            variant="body1"
            sx={{
              color: "#77716E",
              fontSize: { xs: "0.92rem", sm: "1.02rem" },
              maxWidth: 600,
              mx: "auto",
            }}
          >
            A dignified matchmaking experience honoring family traditions and personal choice.
          </Typography>
        </Box>

        <Grid container spacing={{ xs: 2.5, md: 3.5 }} justifyContent="center">
          {steps.map((item) => (
            <Grid item xs={12} md={4} key={item.step}>
              <Card
                className="gk-ornate-card"
                sx={{
                  height: "100%",
                  borderRadius: "18px",
                  border: "1px solid rgba(196, 154, 85, 0.38)",
                  backgroundColor: "#FFFFFF",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <Typography
                  aria-hidden="true"
                  sx={{
                    position: "absolute",
                    top: 10,
                    right: 18,
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: "4.5rem",
                    fontWeight: 700,
                    color: "rgba(196, 154, 85, 0.16)",
                    lineHeight: 1,
                    userSelect: "none",
                  }}
                >
                  {item.step}
                </Typography>

                <CardContent sx={{ p: { xs: 3, sm: 3.5 }, position: "relative", zIndex: 1 }}>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2.5 }}>
                    <Box
                      sx={{
                        width: 56,
                        height: 56,
                        borderRadius: "16px",
                        backgroundColor: "#722F43",
                        border: "1.5px solid #C49A55",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {item.icon}
                    </Box>

                    <Chip
                      label={`STEP ${item.step}`}
                      size="small"
                      sx={{
                        backgroundColor: "#FAF6F0",
                        color: "#722F43",
                        border: "1px solid rgba(196, 154, 85, 0.5)",
                        fontWeight: 700,
                        fontSize: "0.74rem",
                        borderRadius: "9999px",
                      }}
                    />
                  </Box>

                  <Typography
                    variant="h5"
                    sx={{
                      fontFamily: "'Playfair Display', Georgia, serif",
                      fontWeight: 700,
                      color: "#292323",
                      fontSize: "1.28rem",
                      mb: 1,
                    }}
                  >
                    {item.title}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      color: "#77716E",
                      fontSize: "0.92rem",
                      lineHeight: 1.65,
                      mb: 2.5,
                    }}
                  >
                    {item.description}
                  </Typography>

                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.8,
                      px: 1.5,
                      py: 0.6,
                      borderRadius: "9999px",
                      backgroundColor: "rgba(196, 154, 85, 0.14)",
                      border: "1px solid rgba(196, 154, 85, 0.35)",
                    }}
                  >
                    <FaCheckCircle size={13} color="#C49A55" />
                    <Typography
                      variant="caption"
                      sx={{ color: "#722F43", fontWeight: 700, fontSize: "0.78rem" }}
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
