import { Box, Chip, Container, Typography } from "@mui/material";
import {
  CalendarMonthOutlined,
  CheckCircleOutline,
  DateRangeOutlined,
  EditNoteRounded,
  FavoriteBorderRounded,
  ForumOutlined,
  GroupsOutlined,
} from "@mui/icons-material";
import { useGetDashboardStats } from "../api/Auth";
import { SANGAM_TOKENS } from "../../theme/theme";

const Connect = () => {
  const { data: dashboardstats } = useGetDashboardStats();

  const stats = [
    {
      id: 1,
      title: "Verified Profiles",
      value: `${dashboardstats?.stats?.totalProfiles || 0}`,
      icon: <GroupsOutlined />,
    },
    {
      id: 2,
      title: "Joined This Week",
      value: `${dashboardstats?.stats?.thisWeekRegistrations || 0}`,
      icon: <DateRangeOutlined />,
    },
    {
      id: 3,
      title: "Joined This Month",
      value: `${dashboardstats?.stats?.thisMonthRegistrations || 0}`,
      icon: <CalendarMonthOutlined />,
    },
  ];

  const features = [
    {
      id: 1,
      step: "01",
      title: "Create Your Bio-Data",
      description:
        "Register for free in minutes and build a verified matrimonial profile with family preferences.",
      tag: "Free & Verified Setup",
      icon: <EditNoteRounded />,
    },
    {
      id: 2,
      step: "02",
      title: "Swipe & Shortlist Matches",
      description:
        "Review compatibility-scored profiles, tap through verified photos, and save your shortlist.",
      tag: "Smart Match Discovery",
      icon: <FavoriteBorderRounded />,
    },
    {
      id: 3,
      step: "03",
      title: "Connect With Families",
      description:
        "Upgrade to Silver or Premium to express unlimited interest and unlock direct family contact details.",
      tag: "Direct & Private Connect",
      icon: <ForumOutlined />,
    },
  ];

  return (
    <>
      {/* Community Impact Strip */}
      <Box
        sx={{
          backgroundColor: SANGAM_TOKENS.parchment,
          py: { xs: 2, sm: 3, md: 4 },
        }}
      >
        <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3, md: 5 } }}>
          <Box
            sx={{
              background: "linear-gradient(135deg, #881337 0%, #9F1239 100%)",
              borderRadius: "16px",
              boxShadow: "0 16px 36px rgba(136, 19, 55, 0.14)",
              p: { xs: 2.5, sm: 3.5, md: 4.5 },
              position: "relative",
              overflow: "hidden",
              border: "1px solid rgba(212, 175, 55, 0.28)",
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "4px",
                background: "linear-gradient(90deg, #D4AF37, #B4233C, #D4AF37)",
              }}
            />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "minmax(220px, 3fr) 9fr" },
                gap: { xs: 2.5, md: 3 },
                alignItems: "center",
              }}
            >
              <Box sx={{ textAlign: { xs: "center", md: "left" } }}>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    color: "#FFFFFF",
                    fontWeight: 700,
                    fontSize: { xs: "1.6rem", sm: "1.95rem", md: "2.2rem" },
                    lineHeight: 1.2,
                  }}
                >
                  Community{" "}
                  <Box component="span" sx={{ color: SANGAM_TOKENS.champagneGold }}>
                    Momentum
                  </Box>
                </Typography>
                <Typography
                  sx={{
                    color: "rgba(255,255,255,0.75)",
                    mt: 0.75,
                    fontSize: { xs: "0.88rem", sm: "0.95rem" },
                  }}
                >
                  Growing every week with verified family alliances
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
                  gap: { xs: 1.5, md: 2.5 },
                  width: "100%",
                }}
              >
                {stats.map((stat) => (
                  <Box
                    key={stat.id}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.75,
                      p: { xs: 1.75, sm: 2 },
                      minWidth: 0,
                      borderRadius: "14px",
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.12)",
                    }}
                  >
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        flexShrink: 0,
                        borderRadius: "12px",
                        background: "rgba(212, 175, 55, 0.14)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: SANGAM_TOKENS.champagneGold,
                        "& svg": { fontSize: 24 },
                      }}
                    >
                      {stat.icon}
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography
                        className="ss-tabular"
                        sx={{
                          color: "#FFFFFF",
                          fontWeight: 700,
                          fontSize: { xs: "1.45rem", sm: "1.75rem" },
                          lineHeight: 1.15,
                        }}
                      >
                        {stat.value}
                      </Typography>
                      <Typography
                        noWrap
                        sx={{
                          color: "#CBD5E1",
                          fontSize: "0.84rem",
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

      {/* How It Works */}
      <Box
        sx={{
          py: { xs: 5, sm: 6.5, md: 8 },
          backgroundColor: SANGAM_TOKENS.parchment,
        }}
      >
        <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3 } }}>
          <Box sx={{ textAlign: "center", mb: { xs: 4, sm: 5.5 } }}>
            <Chip
              label="THREE THOUGHTFUL STEPS"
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
                lineHeight: 1.2,
              }}
            >
              Your Journey to{" "}
              <Box
                component="span"
                sx={{
                  color: SANGAM_TOKENS.midnightInk,
                  borderBottom: `3px solid ${SANGAM_TOKENS.champagneGold}`,
                }}
              >
                Togetherness
              </Box>
            </Typography>
            <Typography
              sx={{
                color: SANGAM_TOKENS.inkMuted,
                mt: 1.75,
                maxWidth: 560,
                mx: "auto",
                fontSize: { xs: "0.94rem", sm: "1.02rem" },
                lineHeight: 1.6,
              }}
            >
              From setting up your family bio-data to swiping and connecting with verified prospects.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" },
              gap: { xs: 2.25, md: 3 },
            }}
          >
            {features.map((feature) => (
              <Box
                key={feature.id}
                sx={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: "16px",
                  backgroundColor: SANGAM_TOKENS.card,
                  border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                  boxShadow: "0 8px 24px rgba(136, 19, 55, 0.05)",
                  p: { xs: 2.5, sm: 3.25 },
                  display: "flex",
                  flexDirection: "column",
                  textAlign: "left",
                }}
              >
                <Box
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "4px",
                    background: "linear-gradient(90deg, #881337 0%, #D4AF37 100%)",
                  }}
                />

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 2,
                  }}
                >
                  <Box
                    sx={{
                      width: 52,
                      height: 52,
                      flexShrink: 0,
                      borderRadius: "12px",
                      background: "linear-gradient(135deg, #881337 0%, #9F1239 100%)",
                      border: "1px solid rgba(212, 175, 55, 0.45)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: SANGAM_TOKENS.champagneGold,
                      "& svg": { fontSize: 25 },
                    }}
                  >
                    {feature.icon}
                  </Box>

                  <Chip
                    label={`STEP ${feature.step}`}
                    size="small"
                    sx={{
                      backgroundColor: SANGAM_TOKENS.sandSoft,
                      color: SANGAM_TOKENS.midnightInk,
                      fontWeight: 800,
                      fontSize: "0.7rem",
                      letterSpacing: "0.06em",
                      borderRadius: "8px",
                    }}
                  />
                </Box>

                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    color: SANGAM_TOKENS.inkPrimary,
                    fontWeight: 700,
                    mb: 1,
                    fontSize: "1.28rem",
                  }}
                >
                  {feature.title}
                </Typography>

                <Typography
                  variant="body2"
                  sx={{
                    color: SANGAM_TOKENS.inkMuted,
                    lineHeight: 1.65,
                    fontSize: "0.94rem",
                    flex: 1,
                    mb: 2,
                  }}
                >
                  {feature.description}
                </Typography>

                <Box
                  sx={{
                    pt: 1.5,
                    borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    color: SANGAM_TOKENS.midnightInk,
                    fontSize: "0.82rem",
                    fontWeight: 700,
                  }}
                >
                  <CheckCircleOutline sx={{ color: SANGAM_TOKENS.tulsiJade, fontSize: 17 }} />
                  <span>{feature.tag}</span>
                </Box>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default Connect;
