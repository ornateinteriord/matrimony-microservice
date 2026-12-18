import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Container,
  Paper,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import { useReducedMotion } from "framer-motion";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/autoplay";
import Footer from "../footer/Footer";
import { useGetRecentRegisters } from "../api/Auth";
import { calculateAge } from "../../utils/common";
import { SANGAM_TOKENS } from "../../theme/theme";
import { SangamSuccessStoriesSection, SangamTrustBanner } from "../common/SangamGraphics";

const Members = () => {
  const isLargeScreen = useMediaQuery("(min-width:1200px)");
  const isMediumScreen = useMediaQuery("(min-width:900px)");
  const isSmallScreen = useMediaQuery("(min-width:600px)");
  const prefersReducedMotion = useReducedMotion();

  const { data: recentregisters, isLoading, error } = useGetRecentRegisters();

  const getSlidesPerView = () => {
    if (isLargeScreen) return 3;
    if (isMediumScreen) return 2;
    if (isSmallScreen) return 1.4;
    return 1;
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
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
        <Container sx={{ py: 4, textAlign: "center" }}>
          <Typography variant="h6" sx={{ color: SANGAM_TOKENS.inkMuted }}>
            No recent registers found.
          </Typography>
        </Container>
        <Footer />
      </>
    );
  }

  return (
    <Box sx={{ backgroundColor: SANGAM_TOKENS.parchment }}>
      <Container
        maxWidth="lg"
        sx={{
          textAlign: "center",
          pt: { xs: 2, sm: 3 },
          pb: { xs: 6, sm: 8 },
          px: { xs: 2, sm: 3 },
        }}
      >
        <Box sx={{ textAlign: "center", mb: { xs: 4, sm: 5.5 } }}>
          <Chip
            label="RECENT REGISTERS"
            size="small"
            sx={{
              fontWeight: 800,
              fontSize: "0.72rem",
              letterSpacing: "0.1em",
              backgroundColor: SANGAM_TOKENS.champagneSoft,
              color: SANGAM_TOKENS.champagneText,
              border: "1px solid rgba(212, 175, 55, 0.45)",
              borderRadius: "10px",
              px: 1.25,
              mb: 1.5,
            }}
          />
          <Typography
            variant="h3"
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              color: SANGAM_TOKENS.inkPrimary,
              fontWeight: 700,
              fontSize: { xs: "1.8rem", sm: "2.35rem", md: "2.75rem" },
            }}
          >
            New Community Members
          </Typography>
          <Box
            sx={{
              width: "72px",
              height: "4px",
              background: "linear-gradient(90deg, #D4AF37, #B4233C)",
              mx: "auto",
              mt: 2,
              borderRadius: "4px",
            }}
          />
        </Box>

        <Box sx={{ px: { xs: 0, sm: 1 } }}>
          <Swiper
            modules={[Navigation, Autoplay]}
            spaceBetween={20}
            slidesPerView={getSlidesPerView()}
            autoplay={
              prefersReducedMotion
                ? false
                : { delay: 3200, disableOnInteraction: false }
            }
            speed={prefersReducedMotion ? 150 : 700}
            loop={membersData.length > 3}
          >
            {membersData.map((member: any) => {
              const photo = member.image || member.images?.[0];
              const age = calculateAge(member.date_of_birth) ?? member.age ?? "N/A";
              return (
                <SwiperSlide key={member._id || member.registration_no}>
                  <Box sx={{ pb: 2 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        borderRadius: "16px",
                        background: SANGAM_TOKENS.midnightInk,
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                        position: "relative",
                        border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                        minHeight: "390px",
                        boxShadow: "0 12px 28px rgba(11, 25, 44, 0.14)",
                      }}
                    >
                      {photo ? (
                        <Box
                          component="img"
                          src={photo}
                          alt={member.name || "Member"}
                          sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            objectPosition: "center top",
                            position: "absolute",
                            top: 0,
                            left: 0,
                          }}
                        />
                      ) : (
                        <Box
                          sx={{
                            width: "100%",
                            height: "100%",
                            position: "absolute",
                            top: 0,
                            left: 0,
                            background: "linear-gradient(145deg, #1A365D 0%, #0B192C 100%)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            pb: 12,
                            color: "rgba(212, 175, 55, 0.35)",
                            fontSize: "5.5rem",
                            fontWeight: 700,
                            fontFamily: "'Playfair Display', Georgia, serif",
                          }}
                        >
                          {member.name ? member.name.charAt(0).toUpperCase() : "?"}
                        </Box>
                      )}

                      <Box
                        sx={{
                          position: "absolute",
                          bottom: 0,
                          left: 0,
                          right: 0,
                          height: "72%",
                          background:
                            "linear-gradient(to top, rgba(11,25,44,0.98) 0%, rgba(11,25,44,0.78) 55%, rgba(11,25,44,0) 100%)",
                          zIndex: 1,
                        }}
                      />

                      <Typography
                        sx={{
                          position: "absolute",
                          top: 14,
                          right: 14,
                          zIndex: 2,
                          color: SANGAM_TOKENS.inkPrimary,
                          fontSize: "0.74rem",
                          fontWeight: 800,
                          backgroundColor: SANGAM_TOKENS.champagneGold,
                          px: 1.4,
                          py: 0.45,
                          borderRadius: "8px",
                        }}
                      >
                        #{member.registration_no}
                      </Typography>

                      <Box
                        sx={{
                          p: 2.5,
                          display: "flex",
                          flexDirection: "column",
                          flex: 1,
                          justifyContent: "flex-end",
                          textAlign: "left",
                          position: "relative",
                          zIndex: 2,
                        }}
                      >
                        <Typography
                          noWrap
                          sx={{
                            fontFamily: "'Playfair Display', Georgia, serif",
                            color: "#FFFFFF",
                            fontWeight: 700,
                            mb: 0.75,
                            fontSize: "1.4rem",
                          }}
                        >
                          {member.name || "Member"}
                        </Typography>

                        <Box sx={{ display: "flex", gap: 1, mb: 2, alignItems: "center", flexWrap: "wrap" }}>
                          <Chip
                            label={`${age} yrs`}
                            size="small"
                            sx={{
                              backgroundColor: "rgba(212,175,55,0.18)",
                              color: SANGAM_TOKENS.champagneGold,
                              border: "1px solid rgba(212,175,55,0.35)",
                              fontWeight: 700,
                              fontSize: "0.76rem",
                              borderRadius: "8px",
                            }}
                          />
                          <Typography noWrap sx={{ color: "#E2E8F0", fontSize: "0.86rem", fontWeight: 500 }}>
                            {member.city || "Location N/A"}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            width: "100%",
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: 1.5,
                            background: "rgba(255,255,255,0.06)",
                            borderRadius: "12px",
                            p: 1.5,
                            border: "1px solid rgba(255,255,255,0.12)",
                          }}
                        >
                          <Box sx={{ textAlign: "left", minWidth: 0 }}>
                            <Typography sx={{ color: "#94A3B8", fontSize: "0.66rem", textTransform: "uppercase", fontWeight: 700 }}>
                              Caste
                            </Typography>
                            <Typography noWrap sx={{ color: "#F8FAFC", fontSize: "0.82rem", fontWeight: 600 }}>
                              {member.caste || "N/A"}
                            </Typography>
                          </Box>

                          <Box sx={{ textAlign: "left", minWidth: 0 }}>
                            <Typography sx={{ color: "#94A3B8", fontSize: "0.66rem", textTransform: "uppercase", fontWeight: 700 }}>
                              Education
                            </Typography>
                            <Typography noWrap sx={{ color: "#F8FAFC", fontSize: "0.82rem", fontWeight: 600 }}>
                              {member.educational_qualification || "N/A"}
                            </Typography>
                          </Box>

                          <Box sx={{ textAlign: "left", gridColumn: "span 2", minWidth: 0 }}>
                            <Typography sx={{ color: "#94A3B8", fontSize: "0.66rem", textTransform: "uppercase", fontWeight: 700 }}>
                              Occupation
                            </Typography>
                            <Typography noWrap sx={{ color: "#F8FAFC", fontSize: "0.82rem", fontWeight: 600 }}>
                              {member.occupation || "N/A"}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Paper>
                  </Box>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </Box>
      </Container>
      <SangamTrustBanner />
      <SangamSuccessStoriesSection />
      <Footer />
    </Box>
  );
};

export default Members;
