import React from "react";
import {
  Box,
  Button,
  Container,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import {
  VerifiedUser as VerifiedUserIcon,
  Lock as LockIcon,
  AutoAwesome as AutoAwesomeIcon,
  SupportAgent as SupportAgentIcon,
  ArrowForward as ArrowForwardIcon,
} from "@mui/icons-material";
import wall1 from "../../assets/wallpaper/wall1.jpg";
import card4 from "../../assets/card4.jpg";
import wall2 from "../../assets/wallpaper/wall2.jpg";
import Navbar from "../navbar/Navbar";
import { useNavigate } from "react-router-dom";
import "./HeroSlider.scss";
import useAuth from "../hook/UseAuth";
import TokenService from "../token/tokenService";
import SEOHead from "../common/SEOHead";
import OrnamentalDivider from "../UI/OrnamentalDivider";

const HeroSlider = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const navigate = useNavigate();
  const userRole = TokenService.getRole()?.toLowerCase();
  const { isLoggedIn } = useAuth();

  const images = [
    { src: wall1, alt: "Traditional Indian wedding ceremony" },
    { src: card4, alt: "Joyful bride and groom celebration" },
    { src: wall2, alt: "Sacred Indian matrimony ritual" },
  ];

  const sliderSettings = {
    dots: false,
    infinite: true,
    fade: true,
    speed: 1100,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
    arrows: false,
    pauseOnHover: false,
  };

  const handleExploreClick = () => {
    if (isLoggedIn) {
      navigate(
        userRole === "admin"
          ? "/admin/user-table"
          : userRole === "promoter"
          ? "/PromotAdmin/search-profiles"
          : "/user/viewAll"
      );
      return;
    }
    document.getElementById("featured-profiles")?.scrollIntoView({ behavior: "smooth" });
  };

  const trustHighlights = [
    {
      icon: <VerifiedUserIcon sx={{ color: "#D6B77B", fontSize: 22 }} />,
      title: "Admin-Verified Profiles",
      subtitle: "Authentic member & photo review",
    },
    {
      icon: <LockIcon sx={{ color: "#D6B77B", fontSize: 22 }} />,
      title: "Photo Privacy Controls",
      subtitle: "Show to all, premium, or accepted",
    },
    {
      icon: <AutoAwesomeIcon sx={{ color: "#D6B77B", fontSize: 22 }} />,
      title: "Horoscope & Preferences",
      subtitle: "Rashi, Nakshatra & family roots",
    },
    {
      icon: <SupportAgentIcon sx={{ color: "#D6B77B", fontSize: 22 }} />,
      title: "Dedicated Support",
      subtitle: "Personalized matchmaking help",
    },
  ];

  return (
    <Box component="section" className="hero-main-container">
      <SEOHead
        title="Girija Kalyana — Sacred Indian Matrimony"
        description="Join Girija Kalyana, Karnataka's trusted matrimonial platform where meaningful relationships begin and beautiful traditions come together."
        canonicalUrl="https://girijakalyana.com/"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Girija Kalyana Matrimony",
          url: "https://girijakalyana.com",
        }}
      />

      <Navbar />

      {/* Main Hero Canvas */}
      <Box
        sx={{
          position: "relative",
          minHeight: { xs: "520px", sm: "580px", md: "660px", lg: "700px" },
          pt: { xs: "96px", sm: "110px", md: "120px" },
          pb: { xs: 6, md: 8 },
          display: "flex",
          alignItems: "center",
        }}
      >
        {/* Background Wedding Photography Slider */}
        <Box className="hero-bg-slider" aria-hidden="true">
          <Slider {...sliderSettings}>
            {images.map((image, idx) => (
              <Box key={idx} sx={{ height: "100%" }}>
                <img
                  src={image.src}
                  alt={image.alt}
                  className="hero-bg-image"
                  loading={idx === 0 ? "eager" : "lazy"}
                />
              </Box>
            ))}
          </Slider>
        </Box>

        <Box className="hero-overlay" />

        <Container maxWidth="lg" sx={{ position: "relative", zIndex: 2 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "minmax(0, 540px) 1fr" },
              alignItems: "center",
              gap: 4,
            }}
          >
            {/* Glassmorphic Royal Burgundy Hero Card */}
            <Box
              className="gk-fade-in-up"
              sx={{
                background: "rgba(48, 22, 30, 0.72)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                border: "1px solid rgba(214, 183, 123, 0.42)",
                borderRadius: "24px",
                p: { xs: 3, sm: 4, md: 4.5 },
                boxShadow: "0 24px 60px rgba(20, 8, 12, 0.45)",
                color: "#FFFFFF",
              }}
            >
              <OrnamentalDivider variant="light" width={210} sx={{ mb: 1.5 }} />

              <Typography
                component="h1"
                sx={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontWeight: 700,
                  fontSize: { xs: "1.95rem", sm: "2.45rem", md: "2.8rem" },
                  lineHeight: 1.15,
                  color: "#FFFFFF",
                  textAlign: "center",
                  mb: 1.5,
                }}
              >
                Find Your Perfect Life Partner
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: "rgba(250, 246, 240, 0.92)",
                  fontSize: { xs: "0.95rem", sm: "1.05rem" },
                  lineHeight: 1.6,
                  textAlign: "center",
                  mb: 3,
                  maxWidth: 460,
                  mx: "auto",
                }}
              >
                Where meaningful relationships begin and beautiful traditions come together.
              </Typography>

              {/* Hero CTAs */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  gap: 1.5,
                  justifyContent: "center",
                  mb: 2.5,
                }}
              >
                <Button
                  variant="contained"
                  onClick={handleExploreClick}
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    backgroundColor: "#C49A55",
                    color: "#292323",
                    fontWeight: 700,
                    borderRadius: "9999px",
                    px: 3,
                    minHeight: 48,
                    fontSize: "0.96rem",
                    "&:hover": {
                      backgroundColor: "#D6B77B",
                    },
                  }}
                >
                  Explore Profiles
                </Button>
                <Button
                  variant="outlined"
                  onClick={() =>
                    navigate(
                      isLoggedIn
                        ? userRole === "admin"
                          ? "/admin/dashboard"
                          : userRole === "promoter"
                          ? "/PromotAdmin"
                          : "/user/userDashboard"
                        : "/register"
                    )
                  }
                  sx={{
                    borderColor: "rgba(250, 246, 240, 0.7)",
                    color: "#FAF6F0",
                    fontWeight: 600,
                    borderRadius: "9999px",
                    px: 3,
                    minHeight: 48,
                    fontSize: "0.96rem",
                    "&:hover": {
                      borderColor: "#D6B77B",
                      backgroundColor: "rgba(255, 255, 255, 0.1)",
                      boxShadow: "none",
                    },
                  }}
                >
                  {isLoggedIn ? "My Dashboard" : "Create Your Profile"}
                </Button>
              </Box>

              <Typography
                variant="caption"
                sx={{
                  display: "block",
                  textAlign: "center",
                  color: "rgba(250, 246, 240, 0.85)",
                  fontWeight: 600,
                  letterSpacing: "0.04em",
                  mt: 1,
                }}
              >
                Trusted, Verified &amp; Crafted for Families
              </Typography>

              {!isMobile && <OrnamentalDivider variant="light" width={210} sx={{ mt: 1.5, mb: 0 }} />}
            </Box>

            <Box sx={{ display: { xs: "none", md: "block" } }} />
          </Box>
        </Container>
      </Box>

      {/* Deep Royal Burgundy Trust Bar */}
      <Box
        sx={{
          backgroundColor: "#722F43",
          borderTop: "1px solid rgba(196, 154, 85, 0.4)",
          borderBottom: "1px solid rgba(196, 154, 85, 0.35)",
          py: { xs: 2.25, md: 2.5 },
          position: "relative",
          zIndex: 2,
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
              gap: { xs: 2, md: 3 },
            }}
          >
            {trustHighlights.map((item) => (
              <Box
                key={item.title}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                }}
              >
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: "12px",
                    backgroundColor: "rgba(255, 255, 255, 0.08)",
                    border: "1px solid rgba(196, 154, 85, 0.4)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      color: "#FFFFFF",
                      fontWeight: 700,
                      fontSize: { xs: "0.8rem", sm: "0.88rem" },
                      lineHeight: 1.25,
                    }}
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "rgba(250, 246, 240, 0.78)",
                      fontSize: { xs: "0.72rem", sm: "0.76rem" },
                      display: "block",
                      lineHeight: 1.3,
                    }}
                  >
                    {item.subtitle}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default HeroSlider;
