import { Box, Button, Chip, Container, Typography, useMediaQuery, useTheme } from "@mui/material";
import {
  AutoAwesome,
  FavoriteRounded,
  LockOutlined,
  PersonAddAlt1Rounded,
  VerifiedUserOutlined,
  WorkspacePremium,
} from "@mui/icons-material";
import { useReducedMotion } from "framer-motion";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { useNavigate } from "react-router-dom";
import wall1 from "../../assets/wallpaper/wall1.jpg";
import card4 from "../../assets/card4.jpg";
import wall2 from "../../assets/wallpaper/wall2.jpg";
import Navbar from "../navbar/Navbar";
import useAuth from "../hook/UseAuth";
import TokenService from "../token/tokenService";
import { SANGAM_TOKENS } from "../../theme/theme";
import "./HeroSlider.scss";

const HeroSlider = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const isAdmin = TokenService.getRole()?.toLowerCase() === "admin";
  const { isLoggedIn } = useAuth();

  const images = [
    { src: wall1, alt: "Girija Kalyana Match Showcase 1" },
    { src: card4, alt: "Girija Kalyana Match Showcase 2" },
    { src: wall2, alt: "Girija Kalyana Match Showcase 3" },
  ];

  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: prefersReducedMotion ? 150 : 750,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: !prefersReducedMotion,
    autoplaySpeed: 4200,
    arrows: false,
    pauseOnHover: true,
  };

  return (
    <Box className="hero-editorial-root">
      <Navbar />

      <Container
        maxWidth="xl"
        sx={{
          px: { xs: 2, sm: 3, md: 5 },
          py: { xs: 3, sm: 4.5, md: 6.5 },
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1.15fr) minmax(0, 0.85fr)" },
            gap: { xs: 3, md: 5 },
            alignItems: "center",
          }}
        >
          {/* Left Editorial Column */}
          <Box sx={{ minWidth: 0, textAlign: { xs: "left", md: "left" } }}>
            <Chip
              icon={
                <VerifiedUserOutlined
                  sx={{ fontSize: "15px !important", color: `${SANGAM_TOKENS.champagneText} !important` }}
                />
              }
              label="TRUSTED FAMILY MATRIMONY"
              size="small"
              sx={{
                mb: 2,
                backgroundColor: SANGAM_TOKENS.champagneSoft,
                color: SANGAM_TOKENS.champagneText,
                border: `1px solid rgba(212, 175, 55, 0.48)`,
                fontWeight: 800,
                fontSize: "0.72rem",
                letterSpacing: "0.08em",
                borderRadius: "10px",
              }}
            />

            <Typography
              component="h1"
              sx={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 700,
                color: SANGAM_TOKENS.inkPrimary,
                fontSize: { xs: "2rem", sm: "2.65rem", md: "3.35rem" },
                lineHeight: 1.12,
                letterSpacing: "-0.02em",
                mb: 2,
              }}
            >
              Meaningful Alliances Built on{" "}
              <Box
                component="span"
                sx={{
                  color: SANGAM_TOKENS.sindoorRose,
                  borderBottom: `3px solid ${SANGAM_TOKENS.champagneGold}`,
                  pb: 0.25,
                }}
              >
                Trust
              </Box>
            </Typography>

            <Typography
              sx={{
                color: SANGAM_TOKENS.inkMuted,
                fontSize: { xs: "0.98rem", sm: "1.1rem" },
                lineHeight: 1.65,
                maxWidth: 560,
                mb: 3.25,
              }}
            >
              Discover photo-verified matches tailored by community values, education, and family compatibility in a calm, modern experience.
            </Typography>

            {/* Primary & Secondary CTAs */}
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "stretch", sm: "center" },
                gap: 1.5,
                mb: 3,
              }}
            >
              {isLoggedIn ? (
                <>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<FavoriteRounded />}
                    onClick={() =>
                      navigate(isAdmin ? "/admin/dashboard" : "/user/MyMatches")
                    }
                    sx={{
                      minHeight: 50,
                      px: 3.5,
                      borderRadius: "12px",
                      backgroundColor: SANGAM_TOKENS.sindoorRose,
                      color: "#FFFFFF",
                      fontWeight: 700,
                      fontSize: "1rem",
                      "&:hover": { backgroundColor: SANGAM_TOKENS.sindoorHover },
                    }}
                  >
                    {isAdmin ? "Open Admin Portal" : "Open Match Deck"}
                  </Button>
                  {!isAdmin && (
                    <Button
                      variant="outlined"
                      size="large"
                      onClick={() => navigate("/user/userDashboard")}
                      sx={{
                        minHeight: 50,
                        px: 3,
                        borderRadius: "12px",
                        borderColor: SANGAM_TOKENS.midnightInk,
                        color: SANGAM_TOKENS.midnightInk,
                        fontWeight: 700,
                      }}
                    >
                      Home &amp; Activity
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<PersonAddAlt1Rounded />}
                    onClick={() => navigate("/register")}
                    sx={{
                      minHeight: 50,
                      px: 3.5,
                      borderRadius: "12px",
                      backgroundColor: SANGAM_TOKENS.midnightInk,
                      color: "#FFFFFF",
                      fontWeight: 700,
                      fontSize: "1rem",
                      boxShadow: "0 8px 20px rgba(136, 19, 55, 0.16)",
                      "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
                    }}
                  >
                    Create Free Bio-Data
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => navigate("/login")}
                    sx={{
                      minHeight: 50,
                      px: 3,
                      borderRadius: "12px",
                      borderColor: SANGAM_TOKENS.sandBorder,
                      backgroundColor: SANGAM_TOKENS.card,
                      color: SANGAM_TOKENS.inkPrimary,
                      fontWeight: 700,
                      fontSize: "0.98rem",
                      "&:hover": {
                        borderColor: SANGAM_TOKENS.midnightInk,
                        backgroundColor: SANGAM_TOKENS.sandSoft,
                      },
                    }}
                  >
                    Sign In
                  </Button>
                  <Button
                    variant="text"
                    size="large"
                    startIcon={<WorkspacePremium sx={{ color: SANGAM_TOKENS.champagneText }} />}
                    onClick={() => navigate("/membership")}
                    sx={{
                      minHeight: 48,
                      px: 1.5,
                      borderRadius: "10px",
                      color: SANGAM_TOKENS.champagneText,
                      fontWeight: 700,
                      fontSize: "0.92rem",
                    }}
                  >
                    Plans from ₹999
                  </Button>
                </>
              )}
            </Box>

            {/* Trust Micro-Cues */}
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 2,
                pt: 2,
                borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                <VerifiedUserOutlined sx={{ fontSize: 18, color: SANGAM_TOKENS.tulsiJade }} />
                <Typography sx={{ fontSize: "0.84rem", fontWeight: 600, color: SANGAM_TOKENS.inkPrimary }}>
                  Photo-Verified Profiles
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                <AutoAwesome sx={{ fontSize: 18, color: SANGAM_TOKENS.champagneText }} />
                <Typography sx={{ fontSize: "0.84rem", fontWeight: 600, color: SANGAM_TOKENS.inkPrimary }}>
                  Compatibility Scoring
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                <LockOutlined sx={{ fontSize: 18, color: SANGAM_TOKENS.midnightInk }} />
                <Typography sx={{ fontSize: "0.84rem", fontWeight: 600, color: SANGAM_TOKENS.inkPrimary }}>
                  Family Privacy Controls
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Right Editorial Patrika Preview Frame */}
          <Box sx={{ minWidth: 0, position: "relative" }}>
            <Box
              className="hero-editorial-slider"
              sx={{
                position: "relative",
                borderRadius: "16px",
                overflow: "hidden",
                border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                boxShadow: "0 20px 44px rgba(136, 19, 55, 0.14)",
                backgroundColor: SANGAM_TOKENS.midnightInk,
              }}
            >
              <Slider {...settings}>
                {images.map((image, index) => (
                  <Box key={index} sx={{ height: { xs: 250, sm: 340, md: 440 } }}>
                    <img
                      src={image.src}
                      alt={image.alt}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: "center top",
                        display: "block",
                      }}
                    />
                  </Box>
                ))}
              </Slider>

              {/* Smooth Bottom Scrim */}
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(to top, rgba(136, 19, 55, 0.88) 0%, rgba(136, 19, 55, 0.22) 48%, rgba(136, 19, 55, 0) 75%)",
                  pointerEvents: "none",
                }}
              />

              {/* Patrika Sample Compatibility Seal Card Overlay */}
              <Box
                sx={{
                  position: "absolute",
                  bottom: isMobile ? 12 : 18,
                  left: isMobile ? 12 : 18,
                  right: isMobile ? 12 : 18,
                  p: { xs: 1.4, sm: 1.75 },
                  borderRadius: "12px",
                  backgroundColor: "rgba(136, 19, 55, 0.86)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(212, 175, 55, 0.42)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.5,
                  pointerEvents: "none",
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      color: SANGAM_TOKENS.champagneGold,
                      fontSize: "0.7rem",
                      fontWeight: 800,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                    }}
                  >
                    CURATED MATCH EXPERIENCE
                  </Typography>
                  <Typography
                    noWrap
                    sx={{
                      fontFamily: "'Playfair Display', Georgia, serif",
                      color: "#FFFFFF",
                      fontWeight: 700,
                      fontSize: { xs: "0.98rem", sm: "1.1rem" },
                    }}
                  >
                    Verified Family Bio-Data
                  </Typography>
                  <Typography noWrap sx={{ color: "#CBD5E1", fontSize: "0.78rem" }}>
                    Bengaluru • Mysuru • Community Directory
                  </Typography>
                </Box>
                <Box
                  sx={{
                    px: 1.4,
                    py: 0.7,
                    borderRadius: "10px",
                    backgroundColor: SANGAM_TOKENS.tulsiJade,
                    color: "#FFFFFF",
                    fontWeight: 800,
                    fontSize: "0.78rem",
                    flexShrink: 0,
                  }}
                >
                  92% Match
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default HeroSlider;
