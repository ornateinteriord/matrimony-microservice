import React from "react";
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  Button,
  Grid,
  List,
  ListItem,
  Divider,
  useMediaQuery,
  CircularProgress,
  Alert,
} from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/autoplay";
import {
  FaBriefcase,
  FaMapMarkerAlt,
  FaGraduationCap,
  FaArrowRight,
  FaCheckCircle,
  FaShieldAlt,
  FaLock,
  FaUserCheck,
  FaCreditCard,
} from "react-icons/fa";
import Footer from "../footer/Footer";
import { useGetRecentRegisters } from "../api/Auth";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hook/UseAuth";
import { calculateAge } from "../../utils/common";
import { membershipOptions } from "../../assets/memberShipOptions/MemberShipPlans";
import OrnamentalDivider from "../UI/OrnamentalDivider";

const Members = () => {
  const isLargeScreen = useMediaQuery("(min-width:1200px)");
  const isMediumScreen = useMediaQuery("(min-width:900px)");
  const isSmallScreen = useMediaQuery("(min-width:600px)");
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const { data: recentregisters, isLoading, error } = useGetRecentRegisters();

  const getSlidesPerView = () => {
    if (isLargeScreen) return 3;
    if (isMediumScreen) return 2;
    if (isSmallScreen) return 1.4;
    return 1;
  };

  const handleCardClick = () => {
    if (isLoggedIn) {
      navigate("/user/viewAll");
    } else {
      window.dispatchEvent(new CustomEvent("open-login-dialog"));
    }
  };

  const membersData = Array.isArray(recentregisters) ? recentregisters : [];

  const privacyPillars = [
    {
      icon: <FaUserCheck size={20} color="#D6B77B" />,
      title: "Admin-Verified Onboarding",
      desc: "Accounts and profile photos are reviewed by our verification team before appearing to members.",
    },
    {
      icon: <FaLock size={20} color="#D6B77B" />,
      title: "Customizable Photo Privacy",
      desc: "Control photo visibility with 3 built-in settings: Show to All, Premium Members Only, or Accepted Requests Only.",
    },
    {
      icon: <FaShieldAlt size={20} color="#D6B77B" />,
      title: "Masked Contact Details",
      desc: "Phone numbers and email addresses stay protected from free browsing until upgraded or accepted.",
    },
    {
      icon: <FaCreditCard size={20} color="#D6B77B" />,
      title: "Verified Payment Handling",
      desc: "Secure UPI QR & Cashfree order verification with transparent receipt tracking and support ticketing.",
    },
  ];

  return (
    <>
      {/* SECTION: Featured Profiles */}
      <Box
        id="featured-profiles"
        component="section"
        sx={{
          backgroundColor: "#FFFFFF",
          borderTop: "1px solid #E8D8D0",
          py: { xs: 6, md: 9 },
          position: "relative",
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: { xs: 4, md: 5.5 } }}>
            <Chip
              label="FEATURED PROFILES"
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
              Newly Joined Brides &amp; Grooms
            </Typography>
            <OrnamentalDivider width={220} sx={{ my: 1 }} />
            <Typography
              variant="body1"
              sx={{
                color: "#77716E",
                fontSize: { xs: "0.94rem", sm: "1.05rem" },
                maxWidth: 620,
                mx: "auto",
              }}
            >
              Real, recently registered members actively seeking their life partner on Girija Kalyana.
            </Typography>
          </Box>

          {isLoading ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="220px">
              <CircularProgress sx={{ color: "#722F43" }} />
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ borderRadius: "14px" }}>
              Error loading recent profiles: {(error as Error).message}
            </Alert>
          ) : membersData.length === 0 ? (
            <Box
              sx={{
                textAlign: "center",
                py: 5,
                px: 3,
                backgroundColor: "#FAF6F0",
                borderRadius: "18px",
                border: "1px solid #E8D8D0",
              }}
            >
              <Typography variant="h6" sx={{ color: "#292323", fontWeight: 700, mb: 1 }}>
                No recently joined profiles found
              </Typography>
              <Typography variant="body2" sx={{ color: "#77716E", mb: 2.5 }}>
                {isLoggedIn
                  ? "Browse the full member directory to search across all verified profiles."
                  : "Sign in or register free to explore verified profiles."}
              </Typography>
              <Button variant="contained" onClick={handleCardClick} sx={{ borderRadius: "9999px" }}>
                {isLoggedIn ? "Browse Full Directory" : "Member Login"}
              </Button>
            </Box>
          ) : (
            <Box
              sx={{
                px: { xs: 0, sm: 1 },
                pb: 1,
                "& .swiper-button-prev, & .swiper-button-next": {
                  color: "#722F43",
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  backgroundColor: "#FFFFFF",
                  boxShadow: "0 4px 16px rgba(41, 35, 35, 0.14)",
                  border: "1px solid #C49A55",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    backgroundColor: "#722F43",
                    color: "#FFFFFF",
                  },
                  "&::after": {
                    fontSize: "16px",
                    fontWeight: 800,
                  },
                },
              }}
            >
              <Swiper
                modules={[Navigation, Autoplay]}
                navigation
                spaceBetween={24}
                slidesPerView={getSlidesPerView()}
                autoplay={{ delay: 4200, disableOnInteraction: true }}
                speed={800}
                loop={membersData.length > 3}
              >
                {membersData.map((member: any, idx: number) => {
                  const displayName = member.name || member.full_name || "Verified Member";
                  const userInitial = displayName.charAt(0).toUpperCase() || "M";
                  const locationText = member.city || "Karnataka, India";
                  const occupationText =
                    member.occupation || member.educational_qualification || "Member Profile";
                  const computedAge = calculateAge(member.date_of_birth) ?? member.age;
                  const regNo =
                    member.registration_no ||
                    member.ref_no ||
                    member.user_id ||
                    `GK-${idx + 101}`;

                  return (
                    <SwiperSlide key={member._id || regNo || idx}>
                      <Box sx={{ py: 1.5, px: 0.5 }}>
                        <Card
                          className="gk-ornate-card"
                          sx={{
                            borderRadius: "18px",
                            border: "1px solid rgba(196, 154, 85, 0.4)",
                            overflow: "hidden",
                            display: "flex",
                            flexDirection: "column",
                          }}
                        >
                          {/* Header Portrait / Monogram Band */}
                          <Box
                            sx={{
                              width: "100%",
                              height: 220,
                              position: "relative",
                              background: member.image
                                ? "#542030"
                                : "linear-gradient(145deg, #542030 0%, #722F43 60%, #8C4055 100%)",
                              backgroundImage: member.image ? `url(${member.image})` : undefined,
                              backgroundSize: "cover",
                              backgroundPosition: "center top",
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "space-between",
                              p: 2,
                            }}
                          >
                            <Box
                              sx={{
                                position: "absolute",
                                inset: 0,
                                background:
                                  "linear-gradient(180deg, rgba(41,35,35,0.45) 0%, rgba(41,35,35,0) 40%, rgba(41,35,35,0.82) 100%)",
                              }}
                            />

                            {/* Top ID Pill */}
                            <Box sx={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between" }}>
                              <Box
                                sx={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  backgroundColor: "rgba(41, 35, 35, 0.85)",
                                  border: "1px solid #C49A55",
                                  color: "#D6B77B",
                                  fontWeight: 700,
                                  fontSize: "0.75rem",
                                  borderRadius: "9999px",
                                  px: 1.4,
                                  py: 0.35,
                                  fontFamily: "monospace",
                                }}
                              >
                                ID: {regNo}
                              </Box>
                            </Box>

                            {/* Monogram Avatar if no public photo */}
                            {!member.image && (
                              <Box
                                sx={{
                                  position: "absolute",
                                  top: "44%",
                                  left: "50%",
                                  transform: "translate(-50%, -50%)",
                                  width: 78,
                                  height: 78,
                                  borderRadius: "50%",
                                  backgroundColor: "#FAF6F0",
                                  border: "2.5px solid #C49A55",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  boxShadow: "0 8px 20px rgba(0,0,0,0.28)",
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontFamily: "'Playfair Display', Georgia, serif",
                                    fontSize: "2.15rem",
                                    fontWeight: 700,
                                    color: "#722F43",
                                  }}
                                >
                                  {userInitial}
                                </Typography>
                              </Box>
                            )}

                            {/* Bottom Name & Location */}
                            <Box sx={{ position: "relative", zIndex: 2, textAlign: "left" }}>
                              <Typography
                                sx={{
                                  fontFamily: "'Playfair Display', Georgia, serif",
                                  color: "#FFFFFF",
                                  fontWeight: 700,
                                  fontSize: "1.22rem",
                                  lineHeight: 1.2,
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                }}
                              >
                                {displayName}
                                {computedAge ? `, ${computedAge} yrs` : ""}
                              </Typography>
                              <Typography
                                sx={{
                                  color: "#D6B77B",
                                  fontSize: "0.82rem",
                                  fontWeight: 600,
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 0.6,
                                  mt: 0.35,
                                }}
                              >
                                <FaMapMarkerAlt size={11} color="#C49A55" />
                                {locationText}
                              </Typography>
                            </Box>
                          </Box>

                          {/* Details Body */}
                          <CardContent sx={{ p: 2.5, display: "flex", flexDirection: "column", gap: 1.25 }}>
                            <Box sx={{ display: "flex", gap: 0.8, flexWrap: "wrap" }}>
                              {member.caste && (
                                <Chip
                                  label={member.caste}
                                  size="small"
                                  sx={{
                                    height: 24,
                                    fontSize: "0.74rem",
                                    fontWeight: 700,
                                    backgroundColor: "rgba(114, 47, 67, 0.08)",
                                    color: "#722F43",
                                    border: "1px solid rgba(114, 47, 67, 0.16)",
                                  }}
                                />
                              )}
                              {member.height && (
                                <Chip
                                  label={member.height}
                                  size="small"
                                  sx={{
                                    height: 24,
                                    fontSize: "0.74rem",
                                    fontWeight: 600,
                                    backgroundColor: "#FAF6F0",
                                    color: "#292323",
                                    border: "1px solid #E8D8D0",
                                  }}
                                />
                              )}
                            </Box>

                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                px: 1.5,
                                py: 0.85,
                                borderRadius: "10px",
                                backgroundColor: "#FAF6F0",
                                border: "1px solid #E8D8D0",
                              }}
                            >
                              <FaBriefcase size={13} color="#722F43" style={{ flexShrink: 0 }} />
                              <Typography
                                sx={{
                                  color: "#292323",
                                  fontSize: "0.84rem",
                                  fontWeight: 600,
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                }}
                              >
                                {occupationText}
                              </Typography>
                            </Box>

                            {member.educational_qualification && (
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                  px: 1.5,
                                  py: 0.85,
                                  borderRadius: "10px",
                                  backgroundColor: "rgba(196, 154, 85, 0.09)",
                                  border: "1px solid rgba(196, 154, 85, 0.25)",
                                }}
                              >
                                <FaGraduationCap size={14} color="#9B7435" style={{ flexShrink: 0 }} />
                                <Typography
                                  sx={{
                                    color: "#292323",
                                    fontSize: "0.84rem",
                                    fontWeight: 500,
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                  }}
                                >
                                  {member.educational_qualification}
                                </Typography>
                              </Box>
                            )}

                            <Button
                              fullWidth
                              variant="contained"
                              onClick={handleCardClick}
                              endIcon={<FaArrowRight size={12} />}
                              sx={{
                                mt: 0.5,
                                backgroundColor: "#722F43",
                                color: "#FFFFFF",
                                borderRadius: "9999px",
                                minHeight: 44,
                                fontWeight: 700,
                                "&:hover": { backgroundColor: "#542030" },
                              }}
                            >
                              View Profile
                            </Button>
                          </CardContent>
                        </Card>
                      </Box>
                    </SwiperSlide>
                  );
                })}
              </Swiper>
            </Box>
          )}
        </Container>
      </Box>

      {/* SECTION: Membership Plans Preview (Exact Existing Plans & Pricing) */}
      <Box
        component="section"
        sx={{
          backgroundColor: "#FAF6F0",
          borderTop: "1px solid #E8D8D0",
          py: { xs: 6, md: 9 },
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: { xs: 4, md: 6 } }}>
            <Chip
              label="MEMBERSHIP PLANS"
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
                fontSize: { xs: "1.85rem", sm: "2.3rem", md: "2.65rem" },
                color: "#292323",
                mb: 1,
              }}
            >
              Thoughtful Plans for Every Family
            </Typography>
            <OrnamentalDivider width={210} sx={{ my: 1 }} />
            <Typography variant="body1" sx={{ color: "#77716E", maxWidth: 620, mx: "auto" }}>
              Start free or unlock full contact access, photo privacy controls, and unlimited interests with Silver or Premium.
            </Typography>
          </Box>

          <Grid container spacing={3} alignItems="stretch" justifyContent="center">
            {/* Free Membership Card */}
            <Grid item xs={12} md={4}>
              <Card
                className="gk-ornate-card"
                sx={{
                  height: "100%",
                  borderRadius: "18px",
                  border: "1px solid #E8D8D0",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <CardContent sx={{ p: 3.5, display: "flex", flexDirection: "column", flexGrow: 1 }}>
                  <Chip
                    label="STARTER"
                    size="small"
                    sx={{
                      alignSelf: "flex-start",
                      mb: 1.5,
                      backgroundColor: "#FAF6F0",
                      color: "#77716E",
                      fontWeight: 700,
                    }}
                  />
                  <Typography
                    variant="h5"
                    sx={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, color: "#292323", mb: 1 }}
                  >
                    FREE MEMBERSHIP
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, mb: 0.5 }}>
                    <Typography variant="h3" sx={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, color: "#722F43" }}>
                      ₹0
                    </Typography>
                    <Typography variant="body2" sx={{ color: "#77716E" }}>
                      / Unlimited
                    </Typography>
                  </Box>
                  <Divider sx={{ my: 2, borderColor: "#E8D8D0" }} />
                  <List dense sx={{ flexGrow: 1, mb: 2 }}>
                    {[
                      "Create complete matrimony bio-data",
                      "Upload profile photos",
                      "Browse verified member profiles",
                      "Receive interest requests",
                    ].map((feat) => (
                      <ListItem key={feat} sx={{ px: 0, py: 0.5, gap: 1.25 }}>
                        <FaCheckCircle size={14} color="#C49A55" style={{ flexShrink: 0 }} />
                        <Typography variant="body2" sx={{ color: "#292323" }}>
                          {feat}
                        </Typography>
                      </ListItem>
                    ))}
                  </List>
                  <Button
                    component={Link}
                    to="/register"
                    variant="outlined"
                    fullWidth
                    sx={{ borderRadius: "9999px", minHeight: 46, borderColor: "#722F43", color: "#722F43" }}
                  >
                    Register Free
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            {/* Silver & Premium Membership Cards from MemberShipPlans.ts */}
            {membershipOptions.map((plan) => {
              const isPremium = plan.name.includes("PREMIUM");
              const planRole = isPremium ? "PremiumUser" : "SilverUser";
              return (
                <Grid item xs={12} md={4} key={plan.name}>
                  <Card
                    className="gk-ornate-card"
                    sx={{
                      height: "100%",
                      borderRadius: "18px",
                      border: isPremium ? "2px solid #C49A55" : "1px solid rgba(196, 154, 85, 0.45)",
                      backgroundColor: isPremium ? "#722F43" : "#FFFFFF",
                      color: isPremium ? "#FFFFFF" : "#292323",
                      display: "flex",
                      flexDirection: "column",
                      position: "relative",
                      boxShadow: isPremium ? "0 18px 40px rgba(84, 32, 48, 0.22)" : undefined,
                    }}
                  >
                    <CardContent sx={{ p: 3.5, display: "flex", flexDirection: "column", flexGrow: 1 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
                        <Chip
                          label={isPremium ? "MOST POPULAR" : plan.duration}
                          size="small"
                          sx={{
                            backgroundColor: isPremium ? "#C49A55" : "rgba(114, 47, 67, 0.08)",
                            color: isPremium ? "#292323" : "#722F43",
                            fontWeight: 700,
                          }}
                        />
                        <Chip
                          label={plan.discount}
                          size="small"
                          sx={{
                            backgroundColor: isPremium ? "rgba(255,255,255,0.16)" : "rgba(196, 154, 85, 0.18)",
                            color: isPremium ? "#FAF6F0" : "#9B7435",
                            fontWeight: 700,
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
                        }}
                      >
                        {plan.name}
                      </Typography>

                      <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, mb: 0.5 }}>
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
                            color: isPremium ? "rgba(250,246,240,0.65)" : "#77716E",
                          }}
                        >
                          {plan.originalPrice}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: isPremium ? "#E8D8D0" : "#77716E", fontWeight: 600 }}
                        >
                          / {plan.duration}
                        </Typography>
                      </Box>

                      <Divider
                        sx={{
                          my: 2,
                          borderColor: isPremium ? "rgba(214, 183, 123, 0.3)" : "#E8D8D0",
                        }}
                      />

                      <List dense sx={{ flexGrow: 1, mb: 2 }}>
                        {plan.features.map((feat) => (
                          <ListItem key={feat} sx={{ px: 0, py: 0.5, gap: 1.25 }}>
                            <FaCheckCircle
                              size={14}
                              color={isPremium ? "#D6B77B" : "#C49A55"}
                              style={{ flexShrink: 0 }}
                            />
                            <Typography
                              variant="body2"
                              sx={{ color: isPremium ? "rgba(250, 246, 240, 0.92)" : "#292323" }}
                            >
                              {feat}
                            </Typography>
                          </ListItem>
                        ))}
                      </List>

                      <Button
                        component={Link}
                        to={`/register?type=${planRole}`}
                        variant="contained"
                        fullWidth
                        sx={{
                          borderRadius: "9999px",
                          minHeight: 46,
                          fontWeight: 700,
                          backgroundColor: isPremium ? "#C49A55" : "#722F43",
                          color: isPremium ? "#292323" : "#FFFFFF",
                          "&:hover": {
                            backgroundColor: isPremium ? "#D6B77B" : "#542030",
                          },
                        }}
                      >
                        Choose {isPremium ? "Premium" : "Silver"}
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          <Box sx={{ textAlign: "center", mt: 3.5 }}>
            <Button
              component={Link}
              to="/membership"
              variant="text"
              endIcon={<FaArrowRight size={13} />}
              sx={{ color: "#722F43", fontWeight: 700 }}
            >
              Compare Plans &amp; Apply Referral Promocode
            </Button>
          </Box>
        </Container>
      </Box>

      {/* SECTION: Trust & Privacy (Genuine Existing Safeguards) */}
      <Box
        component="section"
        sx={{
          backgroundColor: "#E8D8D0",
          borderTop: "1px solid rgba(196, 154, 85, 0.35)",
          py: { xs: 5.5, md: 7.5 },
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: "center", mb: { xs: 3.5, md: 5 } }}>
            <Typography
              variant="h3"
              sx={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 700,
                fontSize: { xs: "1.75rem", sm: "2.2rem" },
                color: "#292323",
                mb: 1,
              }}
            >
              Built Around Dignity, Privacy &amp; Trust
            </Typography>
            <Typography variant="body1" sx={{ color: "#542030", maxWidth: 620, mx: "auto" }}>
              Your personal information and family details are protected by built-in platform safeguards and DPDP Act 2023 compliance.
            </Typography>
          </Box>

          <Grid container spacing={2.5}>
            {privacyPillars.map((pillar) => (
              <Grid item xs={12} sm={6} md={3} key={pillar.title}>
                <Box
                  sx={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "16px",
                    p: 2.75,
                    height: "100%",
                    border: "1px solid rgba(196, 154, 85, 0.38)",
                    boxShadow: "0 4px 16px rgba(41, 35, 35, 0.04)",
                  }}
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: "12px",
                      backgroundColor: "#722F43",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 1.75,
                    }}
                  >
                    {pillar.icon}
                  </Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#292323", mb: 0.75 }}>
                    {pillar.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#77716E", lineHeight: 1.6 }}>
                    {pillar.desc}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Footer />
    </>
  );
};

export default Members;
