import React from "react";
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  Avatar,
  Button,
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
} from "react-icons/fa";
import Footer from "../footer/Footer";
import { useGetRecentRegisters } from "../api/Auth";
import { useNavigate } from "react-router-dom";
import useAuth from "../hook/UseAuth";
import { calculateAge } from "../../utils/common";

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
    if (isSmallScreen) return 1.5;
    return 1;
  };

  const handleCardClick = () => {
    if (isLoggedIn) {
      navigate("/user/viewAll");
    } else {
      window.dispatchEvent(new CustomEvent("open-login-dialog"));
    }
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="220px">
        <CircularProgress sx={{ color: "#800000" }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Container sx={{ mt: 3 }}>
        <Alert severity="error">Error loading recent registers: {error.message}</Alert>
      </Container>
    );
  }

  const membersData = Array.isArray(recentregisters) ? recentregisters : [];

  if (membersData.length === 0) {
    return (
      <>
        <Container sx={{ mt: 4, mb: 6, textAlign: "center" }}>
          <Typography variant="h6" sx={{ color: "#64748B", fontWeight: 600 }}>
            No recent registers found.
          </Typography>
        </Container>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Box
        sx={{
          background: "linear-gradient(180deg, #FFFFFF 0%, #FAF8F2 50%, #F5EFE1 100%)",
          pt: { xs: 8, md: 11 },
          pb: { xs: 8, md: 11 },
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Container maxWidth="lg">
        {/* Section Header */}
        <Box sx={{ textAlign: "center", mb: { xs: 5, md: 7 } }}>
          <Chip
            label="✨ FEATURED MATCHES ✨"
            size="small"
            sx={{
              fontWeight: 800,
              fontSize: "0.75rem",
              letterSpacing: "1.5px",
              background: "linear-gradient(135deg, rgba(212, 175, 55, 0.25) 0%, rgba(128, 0, 0, 0.1) 100%)",
              color: "#800000",
              border: "1.5px solid rgba(212, 175, 55, 0.5)",
              borderRadius: "20px",
              px: 2,
              py: 0.6,
              mb: 2,
              boxShadow: "0 2px 12px rgba(212, 175, 55, 0.2)",
            }}
          />
          <Typography
            variant="h3"
            sx={{
              fontWeight: 900,
              fontSize: { xs: "2.1rem", sm: "2.6rem", md: "3rem" },
              color: "#660000",
              letterSpacing: "-0.5px",
              mb: 1.5,
              fontFamily: "'Outfit', sans-serif",
            }}
          >
            Newly Joined Brides & Grooms
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: "#64748B",
              fontSize: { xs: "0.95rem", sm: "1.1rem" },
              maxWidth: 640,
              mx: "auto",
              lineHeight: 1.6,
            }}
          >
            Hand-verified profiles of educated and cultured individuals who recently joined Girija Kalyana to find their soulmate.
          </Typography>
        </Box>

        {/* Carousel Container */}
        <Box
          sx={{
            px: { xs: 0, sm: 1 },
            pb: 2,
            "& .swiper-button-prev, & .swiper-button-next": {
              color: "#800000",
              width: 44,
              height: 44,
              borderRadius: "50%",
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              boxShadow: "0 4px 14px rgba(0, 0, 0, 0.15)",
              border: "1.5px solid #D4AF37",
              transition: "all 0.2s ease",
              "&:hover": {
                backgroundColor: "#800000",
                color: "#ffffff",
              },
              "&::after": {
                fontSize: "18px",
                fontWeight: 900,
              },
            },
          }}
        >
          <Swiper
            modules={[Navigation, Autoplay]}
            navigation
            spaceBetween={28}
            slidesPerView={getSlidesPerView()}
            autoplay={{ delay: 3500, disableOnInteraction: false }}
            speed={900}
            loop
          >
            {membersData.map((member, idx) => {
              const displayName = member.name || member.full_name || "Verified Member";
              const userInitial = displayName.charAt(0).toUpperCase() || "M";
              const locationText = member.city || "Karnataka, India";
              const occupationText =
                member.occupation || member.educational_qualification || "Professional";
              const regNo =
                member.registration_no ||
                member.ref_no ||
                member.user_id ||
                (member._id ? String(member._id).slice(-6).toUpperCase() : `GK-${idx + 101}`);

              return (
                <SwiperSlide key={member._id || member.registration_no || idx}>
                  <Box sx={{ py: 1.5, px: 0.5 }}>
                    <Card
                      sx={{
                        borderRadius: "24px",
                        backgroundColor: "#ffffff",
                        border: "1.5px solid rgba(212, 175, 55, 0.35)",
                        boxShadow: "0 12px 32px -6px rgba(128, 0, 0, 0.1), 0 4px 12px rgba(0, 0, 0, 0.04)",
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                        position: "relative",
                        transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
                        "&:hover": {
                          transform: "translateY(-8px)",
                          boxShadow: "0 22px 48px -8px rgba(128, 0, 0, 0.22)",
                          borderColor: "#D4AF37",
                        },
                      }}
                    >
                      {/* Portrait Photo Cover Area (Height: 230px) */}
                      <Box
                        sx={{
                          width: "100%",
                          height: 230,
                          position: "relative",
                          backgroundColor: "#420000",
                          backgroundImage: member.image
                            ? `url(${member.image})`
                            : "linear-gradient(145deg, #420000 0%, #680000 50%, #300000 100%)",
                          backgroundSize: "cover",
                          backgroundPosition: "center top",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          p: 2,
                        }}
                      >
                        {/* Gradient Vignette for clear contrast */}
                        <Box
                          sx={{
                            position: "absolute",
                            inset: 0,
                            background:
                              "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.85) 100%)",
                          }}
                        />

                        {/* Top High-Contrast ID Badge */}
                        <Box
                          sx={{
                            position: "relative",
                            zIndex: 2,
                            display: "flex",
                            justifyContent: "flex-start",
                            alignItems: "center",
                            width: "100%",
                          }}
                        >
                          {/* High-Contrast ID Badge */}
                          <Box
                            sx={{
                              display: "inline-flex",
                              alignItems: "center",
                              backgroundColor: "#0F172A",
                              border: "1.5px solid #F59E0B",
                              color: "#FDE047",
                              fontWeight: 900,
                              fontSize: "0.8rem",
                              borderRadius: "14px",
                              px: 1.4,
                              py: 0.5,
                              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.5)",
                              letterSpacing: "0.6px",
                              fontFamily: "monospace",
                            }}
                          >
                            ID: {regNo}
                          </Box>
                        </Box>

                        {/* Large Luxury Initial Avatar if no photo */}
                        {!member.image && (
                          <Box
                            sx={{
                              position: "absolute",
                              top: "45%",
                              left: "50%",
                              transform: "translate(-50%, -50%)",
                              width: 82,
                              height: 82,
                              borderRadius: "50%",
                              background: "linear-gradient(135deg, #D4AF37 0%, #AA7C11 100%)",
                              border: "3.5px solid #ffffff",
                              boxShadow: "0 6px 20px rgba(0,0,0,0.35)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Typography sx={{ fontSize: "2.3rem", fontWeight: 900, color: "#420000" }}>
                              {userInitial}
                            </Typography>
                          </Box>
                        )}

                        {/* Bottom Overlay Info (Name & Age) */}
                        <Box sx={{ position: "relative", zIndex: 1, textAlign: "left" }}>
                          <Typography
                            sx={{
                              color: "#ffffff",
                              fontWeight: 900,
                              fontSize: "1.25rem",
                              lineHeight: 1.2,
                              textShadow: "0 2px 8px rgba(0,0,0,0.8)",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              letterSpacing: "-0.2px",
                            }}
                          >
                            {displayName}, {calculateAge(member.date_of_birth) ?? member.age ?? 26}
                          </Typography>
                          <Typography
                            sx={{
                              color: "#FDE68A",
                              fontSize: "0.82rem",
                              fontWeight: 700,
                              textShadow: "0 1px 4px rgba(0,0,0,0.8)",
                              display: "flex",
                              alignItems: "center",
                              gap: 0.5,
                              mt: 0.4,
                            }}
                          >
                            <FaMapMarkerAlt size={11} color="#D4AF37" />
                            {locationText}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Card Details Body */}
                      <CardContent
                        sx={{
                          p: 2.5,
                          display: "flex",
                          flexDirection: "column",
                          gap: 1.4,
                          textAlign: "left",
                        }}
                      >
                        {/* Tags Row: Caste & Sub-caste */}
                        <Box sx={{ display: "flex", gap: 0.8, flexWrap: "wrap" }}>
                          <Chip
                            label={member.caste || "All Communities"}
                            size="small"
                            sx={{
                              height: 24,
                              fontSize: "0.75rem",
                              fontWeight: 800,
                              backgroundColor: "rgba(128, 0, 0, 0.08)",
                              color: "#800000",
                              border: "1px solid rgba(128, 0, 0, 0.2)",
                              borderRadius: "8px",
                            }}
                          />
                          <Chip
                            label="Never Married"
                            size="small"
                            sx={{
                              height: 24,
                              fontSize: "0.75rem",
                              fontWeight: 600,
                              backgroundColor: "#F1F5F9",
                              color: "#475569",
                              borderRadius: "8px",
                            }}
                          />
                        </Box>

                        {/* Profession */}
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            p: "6px 12px",
                            borderRadius: "10px",
                            backgroundColor: "rgba(128, 0, 0, 0.04)",
                            border: "1px solid rgba(128, 0, 0, 0.08)",
                          }}
                        >
                          <FaBriefcase size={13} color="#800000" style={{ flexShrink: 0 }} />
                          <Typography
                            sx={{
                              color: "#334155",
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

                        {/* Education */}
                        {member.educational_qualification && (
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                              p: "6px 12px",
                              borderRadius: "10px",
                              backgroundColor: "rgba(212, 175, 55, 0.08)",
                              border: "1px solid rgba(212, 175, 55, 0.2)",
                            }}
                          >
                            <FaGraduationCap size={14} color="#B38F26" style={{ flexShrink: 0 }} />
                            <Typography
                              sx={{
                                color: "#475569",
                                fontSize: "0.84rem",
                                fontWeight: 600,
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {member.educational_qualification}
                            </Typography>
                          </Box>
                        )}

                        {/* Action Button */}
                        <Button
                          fullWidth
                          variant="contained"
                          onClick={handleCardClick}
                          endIcon={<FaArrowRight size={12} />}
                          sx={{
                            mt: 0.5,
                            background: "linear-gradient(135deg, #800000 0%, #991B1B 50%, #AA141C 100%)",
                            color: "#FFF8E7",
                            borderRadius: "20px",
                            height: "44px",
                            textTransform: "none",
                            fontWeight: 800,
                            fontSize: "0.92rem",
                            boxShadow: "0 4px 14px rgba(128, 0, 0, 0.25)",
                            "&:hover": {
                              background: "linear-gradient(135deg, #660000 0%, #800000 100%)",
                              boxShadow: "0 6px 20px rgba(128, 0, 0, 0.4)",
                            },
                          }}
                        >
                          Connect Profile
                        </Button>
                      </CardContent>
                    </Card>
                  </Box>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </Box>
      </Container>
    </Box>
    <Footer />
  </>
);
};

export default Members;
