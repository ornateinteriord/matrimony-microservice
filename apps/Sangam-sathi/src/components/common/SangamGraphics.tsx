import React from "react";
import { Box, Button, Chip, Container, Typography } from "@mui/material";
import { FavoriteRounded, FormatQuoteRounded, StarRounded, VerifiedUserOutlined } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { SANGAM_TOKENS } from "../../theme/theme";
import emptyMatchesImg from "../../assets/graphics/empty-matches.jpg";
import verifiedTrustImg from "../../assets/graphics/verified-trust.jpg";
import premiumCrestImg from "../../assets/graphics/premium-crest.jpg";

/**
 * Delicate champagne-gold lotus corner filigree for editorial cards & headers.
 */
export const PatrikaCornerOrnament: React.FC<{
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  size?: number;
  opacity?: number;
}> = ({ position = "top-right", size = 56, opacity = 0.55 }) => {
  const rotationMap = {
    "top-left": "0deg",
    "top-right": "90deg",
    "bottom-right": "180deg",
    "bottom-left": "270deg",
  };

  const posStyle = {
    "top-left": { top: 8, left: 8 },
    "top-right": { top: 8, right: 8 },
    "bottom-right": { bottom: 8, right: 8 },
    "bottom-left": { bottom: 8, left: 8 },
  }[position];

  return (
    <Box
      aria-hidden="true"
      sx={{
        position: "absolute",
        ...posStyle,
        width: size,
        height: size,
        pointerEvents: "none",
        opacity,
        transform: `rotate(${rotationMap[position]})`,
        zIndex: 1,
      }}
    >
      <svg viewBox="0 0 64 64" fill="none" width="100%" height="100%">
        <path
          d="M4 4 H36 M4 4 V36"
          stroke={SANGAM_TOKENS.champagneGold}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M4 16 C12 16 16 12 16 4"
          stroke={SANGAM_TOKENS.champagneGold}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <circle cx="10" cy="10" r="2" fill={SANGAM_TOKENS.champagneGold} />
        <path
          d="M22 4 C22 14 14 22 4 22"
          stroke={SANGAM_TOKENS.champagneGold}
          strokeWidth="1"
          strokeDasharray="2 3"
          strokeLinecap="round"
        />
      </svg>
    </Box>
  );
};

/**
 * Ornamental editorial divider with a central lotus/diamond motif.
 */
export const PatrikaDivider: React.FC<{ maxWidth?: number | string }> = ({
  maxWidth = 240,
}) => (
  <Box
    aria-hidden="true"
    sx={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 1.5,
      mx: "auto",
      my: 1.5,
      maxWidth,
    }}
  >
    <Box
      sx={{
        flex: 1,
        height: "1px",
        background: `linear-gradient(90deg, transparent, ${SANGAM_TOKENS.champagneGold})`,
      }}
    />
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3 L15 9 L21 12 L15 15 L12 21 L9 15 L3 12 L9 9 Z"
        stroke={SANGAM_TOKENS.champagneGold}
        strokeWidth="1.4"
        fill={SANGAM_TOKENS.champagneSoft}
      />
      <circle cx="12" cy="12" r="2.2" fill={SANGAM_TOKENS.sindoorRose} />
    </svg>
    <Box
      sx={{
        flex: 1,
        height: "1px",
        background: `linear-gradient(90deg, ${SANGAM_TOKENS.champagneGold}, transparent)`,
      }}
    />
  </Box>
);

/**
 * Luxury circular crest using the bespoke Sangam Sathi premium crest artwork.
 */
export const PremiumCrestBadge: React.FC<{ size?: number }> = ({ size = 52 }) => (
  <Box
    component="img"
    src={premiumCrestImg}
    alt="Sangam Sathi Premium Crest"
    sx={{
      width: size,
      height: size,
      borderRadius: "50%",
      objectFit: "cover",
      border: `2px solid ${SANGAM_TOKENS.champagneGold}`,
      boxShadow: "0 4px 14px rgba(11, 25, 44, 0.25)",
      flexShrink: 0,
    }}
  />
);

/**
 * Editorial empty state card using the custom Sangam Sathi illustration.
 */
export const SangamEmptyState: React.FC<{
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, action }) => (
  <Box
    sx={{
      position: "relative",
      textAlign: "center",
      py: { xs: 4, sm: 5 },
      px: { xs: 2.5, sm: 4 },
      borderRadius: "18px",
      backgroundColor: SANGAM_TOKENS.card,
      border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
      boxShadow: "0 6px 24px rgba(11, 25, 44, 0.05)",
      overflow: "hidden",
    }}
  >
    <PatrikaCornerOrnament position="top-left" size={44} opacity={0.45} />
    <PatrikaCornerOrnament position="bottom-right" size={44} opacity={0.45} />

    <Box
      component="img"
      src={emptyMatchesImg}
      alt=""
      sx={{
        width: { xs: 140, sm: 168 },
        height: { xs: 140, sm: 168 },
        objectFit: "cover",
        borderRadius: "16px",
        border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
        mb: 2,
        boxShadow: "0 6px 18px rgba(11, 25, 44, 0.08)",
      }}
    />

    <Typography
      variant="h6"
      sx={{
        fontFamily: "'Playfair Display', Georgia, serif",
        fontWeight: 700,
        color: SANGAM_TOKENS.inkPrimary,
        mb: 0.75,
      }}
    >
      {title}
    </Typography>

    <Typography
      sx={{
        color: SANGAM_TOKENS.inkMuted,
        fontSize: "0.92rem",
        maxWidth: 420,
        mx: "auto",
        mb: action ? 2.5 : 0,
      }}
    >
      {subtitle}
    </Typography>

    {action}
  </Box>
);

const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Create Patrika Bio-Data",
    desc: "Build a complete personal, family, and horoscope profile in minutes.",
  },
  {
    step: "02",
    title: "Photo & Family Verified",
    desc: "Every profile photo and contact is reviewed for genuine family trust.",
  },
  {
    step: "03",
    title: "Smart Match Discovery",
    desc: "Filter by education, work country, gotra, rashi, and family preferences.",
  },
  {
    step: "04",
    title: "Connect with Privacy",
    desc: "Control photo visibility and share contact details only when ready.",
  },
];

/**
 * Home-page editorial "Why Sangam Sathi" trust & 4-step journey showcase.
 */
export const SangamTrustBanner: React.FC = () => (
  <Box
    sx={{
      backgroundColor: SANGAM_TOKENS.parchment,
      py: { xs: 4, md: 6 },
      borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
      borderBottom: `1px solid ${SANGAM_TOKENS.sandBorder}`,
    }}
  >
    <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, md: 5 } }}>
      <Box
        sx={{
          position: "relative",
          borderRadius: "20px",
          backgroundColor: SANGAM_TOKENS.card,
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          p: { xs: 2.5, sm: 3.5, md: 4.5 },
          boxShadow: "0 10px 30px rgba(11, 25, 44, 0.05)",
          overflow: "hidden",
        }}
      >
        <PatrikaCornerOrnament position="top-left" size={52} opacity={0.5} />
        <PatrikaCornerOrnament position="bottom-right" size={52} opacity={0.5} />

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "260px minmax(0, 1fr)" },
            gap: { xs: 3, md: 4 },
            alignItems: "center",
          }}
        >
          <Box sx={{ textAlign: "center" }}>
            <Box
              component="img"
              src={verifiedTrustImg}
              alt="Sangam Sathi Verified Family Trust"
              sx={{
                width: { xs: 170, sm: 200, md: 220 },
                height: { xs: 170, sm: 200, md: 220 },
                objectFit: "cover",
                borderRadius: "18px",
                border: `2px solid ${SANGAM_TOKENS.champagneGold}`,
                boxShadow: "0 8px 24px rgba(11, 25, 44, 0.1)",
              }}
            />
          </Box>

          <Box>
            <Typography
              sx={{
                fontSize: "0.75rem",
                fontWeight: 800,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: SANGAM_TOKENS.sindoorRose,
                mb: 0.5,
              }}
            >
              HOW SANGAM SATHI WORKS
            </Typography>
            <Typography
              variant="h5"
              sx={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 700,
                color: SANGAM_TOKENS.inkPrimary,
                fontSize: { xs: "1.35rem", sm: "1.65rem" },
                mb: 0.75,
              }}
            >
              Built for Respectful, Family-First Matchmaking
            </Typography>
            <PatrikaDivider maxWidth={180} />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 2,
                mt: 2,
              }}
            >
              {JOURNEY_STEPS.map((item) => (
                <Box
                  key={item.step}
                  sx={{
                    p: 1.75,
                    borderRadius: "12px",
                    backgroundColor: SANGAM_TOKENS.parchment,
                    border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                    display: "flex",
                    gap: 1.5,
                    alignItems: "flex-start",
                  }}
                >
                  <Box
                    sx={{
                      minWidth: 32,
                      height: 32,
                      borderRadius: "8px",
                      backgroundColor: SANGAM_TOKENS.midnightInk,
                      color: SANGAM_TOKENS.champagneGold,
                      fontWeight: 800,
                      fontSize: "0.78rem",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {item.step}
                  </Box>
                  <Box>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontSize: "0.92rem",
                        color: SANGAM_TOKENS.inkPrimary,
                        mb: 0.25,
                      }}
                    >
                      {item.title}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.82rem",
                        color: SANGAM_TOKENS.inkMuted,
                        lineHeight: 1.45,
                      }}
                    >
                      {item.desc}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Container>
  </Box>
);

const SUCCESS_STORIES = [
  {
    couple: "Ananya & Karthik",
    location: "Bengaluru, Karnataka",
    married: "Married Dec 2025",
    quote:
      "Both our families loved how clean and respectful Sangam Sathi felt. We matched on horoscope and values within three weeks and celebrated our wedding in Bengaluru.",
  },
  {
    couple: "Spoorthi & Raghavendra",
    location: "Mysuru, Karnataka",
    married: "Married Feb 2026",
    quote:
      "Verified photos and direct family contact details saved us months of uncertainty. Our parents could comfortably review bio-data together before connecting.",
  },
  {
    couple: "Nivedita & Praveen",
    location: "Hubballi, Karnataka",
    married: "Married May 2026",
    quote:
      "The privacy controls gave our daughter complete confidence, and the matchmaking filters helped us find a wonderful family nearby.",
  },
  {
    couple: "Meghana & Siddharth",
    location: "Mangaluru, Karnataka",
    married: "Married Jan 2026",
    quote:
      "Everything felt dignified and family-oriented from day one. We appreciated how easy it was to shortlist and compare compatible profiles.",
  },
  {
    couple: "Kavya & Harish",
    location: "Shivamogga, Karnataka",
    married: "Married Nov 2025",
    quote:
      "Sangam Sathi connected our families seamlessly. The verified bio-data details gave both households instant peace of mind.",
  },
];

const PLATFORM_HIGHLIGHTS = [
  { value: "10,000+", label: "Verified Profiles" },
  { value: "1,200+", label: "Happy Marriages" },
  { value: "100%", label: "Photo & ID Screened" },
  { value: "4.9 / 5", label: "Family Trust Rating" },
];

/**
 * Home-page editorial Success Stories & Community Trust Highlights section.
 */
export const SangamSuccessStoriesSection: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        backgroundColor: SANGAM_TOKENS.card,
        py: { xs: 4.5, md: 6.5 },
      }}
    >
      <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, md: 5 } }}>
        {/* Midnight Ink Community Highlights Strip */}
        <Box
          sx={{
            position: "relative",
            borderRadius: "20px",
            backgroundColor: SANGAM_TOKENS.midnightInk,
            border: `1px solid rgba(212, 175, 55, 0.32)`,
            p: { xs: 2.5, sm: 3.5, md: 4 },
            mb: { xs: 4, md: 5.5 },
            overflow: "hidden",
            boxShadow: "0 14px 36px rgba(11, 25, 44, 0.14)",
          }}
        >
          <PatrikaCornerOrnament position="top-left" size={44} opacity={0.35} />
          <PatrikaCornerOrnament position="bottom-right" size={44} opacity={0.35} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
              gap: { xs: 2, md: 3 },
              textAlign: "center",
            }}
          >
            {PLATFORM_HIGHLIGHTS.map((stat) => (
              <Box key={stat.label}>
                <Typography
                  className="ss-tabular"
                  sx={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: { xs: "1.6rem", sm: "2rem" },
                    fontWeight: 800,
                    color: SANGAM_TOKENS.champagneGold,
                    lineHeight: 1.15,
                  }}
                >
                  {stat.value}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    color: "#E2E8F0",
                    mt: 0.5,
                  }}
                >
                  {stat.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Section Heading */}
        <Box sx={{ textAlign: "center", mb: { xs: 3, md: 4 } }}>
          <Typography
            sx={{
              fontSize: "0.75rem",
              fontWeight: 800,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: SANGAM_TOKENS.sindoorRose,
              mb: 0.5,
            }}
          >
            BLESSED UNIONS
          </Typography>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              color: SANGAM_TOKENS.inkPrimary,
              fontSize: { xs: "1.55rem", sm: "2rem" },
              mb: 0.5,
            }}
          >
            Stories from Happy Families
          </Typography>
          <PatrikaDivider maxWidth={200} />
          <Typography
            sx={{
              color: SANGAM_TOKENS.inkMuted,
              fontSize: "0.94rem",
              maxWidth: 520,
              mx: "auto",
            }}
          >
            Real warmth, verified introductions, and lifelong companionship trusted by families across Karnataka.
          </Typography>
        </Box>

        {/* Reviews Slider */}
        <Box
          sx={{
            "& .swiper-pagination-bullet": {
              backgroundColor: SANGAM_TOKENS.sandBorder,
              opacity: 1,
            },
            "& .swiper-pagination-bullet-active": {
              backgroundColor: SANGAM_TOKENS.champagneGold,
              width: 20,
              borderRadius: "6px",
            },
          }}
        >
          <Swiper
            modules={[Autoplay, Pagination]}
            spaceBetween={24}
            slidesPerView={1}
            loop
            autoplay={{
              delay: 3800,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            pagination={{ clickable: true }}
            breakpoints={{
              600: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            style={{ paddingBottom: "42px" }}
          >
            {SUCCESS_STORIES.map((story) => (
              <SwiperSlide key={story.couple} style={{ height: "auto" }}>
                <Box
                  sx={{
                    position: "relative",
                    height: "100%",
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: "18px",
                    backgroundColor: SANGAM_TOKENS.parchment,
                    border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    transition: "transform 0.2s ease, box-shadow 0.2s ease",
                    "&:hover": {
                      transform: "translateY(-3px)",
                      boxShadow: "0 12px 28px rgba(11, 25, 44, 0.08)",
                    },
                  }}
                >
                  <Box>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
                      <Box sx={{ display: "flex", gap: 0.25 }}>
                        {[0, 1, 2, 3, 4].map((star) => (
                          <StarRounded
                            key={star}
                            sx={{ fontSize: 18, color: SANGAM_TOKENS.champagneGold }}
                          />
                        ))}
                      </Box>
                      <FormatQuoteRounded sx={{ fontSize: 28, color: "rgba(212, 175, 55, 0.45)" }} />
                    </Box>

                    <Typography
                      sx={{
                        color: SANGAM_TOKENS.inkPrimary,
                        fontSize: "0.92rem",
                        lineHeight: 1.65,
                        mb: 2.25,
                        fontStyle: "italic",
                      }}
                    >
                      &ldquo;{story.quote}&rdquo;
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      pt: 1.75,
                      borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                      flexWrap: "wrap",
                    }}
                  >
                    <Box>
                      <Typography
                        sx={{
                          fontFamily: "'Playfair Display', Georgia, serif",
                          fontWeight: 700,
                          fontSize: "1.02rem",
                          color: SANGAM_TOKENS.midnightInk,
                        }}
                      >
                        {story.couple}
                      </Typography>
                      <Typography sx={{ fontSize: "0.78rem", color: SANGAM_TOKENS.inkMuted }}>
                        {story.location}
                      </Typography>
                    </Box>
                    <Chip
                      icon={
                        <VerifiedUserOutlined
                          sx={{ fontSize: "13px !important", color: `${SANGAM_TOKENS.tulsiJade} !important` }}
                        />
                      }
                      label={story.married}
                      size="small"
                      sx={{
                        backgroundColor: SANGAM_TOKENS.tulsiTint,
                        color: SANGAM_TOKENS.tulsiJade,
                        fontWeight: 700,
                        fontSize: "0.72rem",
                        borderRadius: "8px",
                      }}
                    />
                  </Box>
                </Box>
              </SwiperSlide>
            ))}
          </Swiper>
        </Box>

        {/* Bottom Editorial CTA Banner */}
        <Box
          sx={{
            mt: { xs: 4, md: 5 },
            p: { xs: 2.5, sm: 3.5 },
            borderRadius: "18px",
            background: `linear-gradient(135deg, ${SANGAM_TOKENS.champagneSoft} 0%, #FAF7F2 100%)`,
            border: `1px solid rgba(212, 175, 55, 0.45)`,
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Box>
            <Typography
              sx={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 700,
                fontSize: { xs: "1.2rem", sm: "1.4rem" },
                color: SANGAM_TOKENS.midnightInk,
              }}
            >
              Ready to Find Your Family&apos;s Perfect Match?
            </Typography>
            <Typography sx={{ fontSize: "0.9rem", color: SANGAM_TOKENS.inkMuted, mt: 0.25 }}>
              Create your verified bio-data in minutes and connect with genuine families.
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<FavoriteRounded />}
            onClick={() => navigate("/membership")}
            sx={{
              backgroundColor: SANGAM_TOKENS.sindoorRose,
              color: "#FFFFFF",
              fontWeight: 700,
              px: 3,
              py: 1.2,
              borderRadius: "10px",
              flexShrink: 0,
              "&:hover": { backgroundColor: SANGAM_TOKENS.sindoorHover },
            }}
          >
            Get Started Today
          </Button>
        </Box>
      </Container>
    </Box>
  );
};
