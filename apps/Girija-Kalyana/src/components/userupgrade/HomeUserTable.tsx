import { useState } from "react";
import { Box, Button, Chip, Paper, Typography } from "@mui/material";
import { FavoriteRounded, LockOpenOutlined, WorkspacePremium } from "@mui/icons-material";
import ExplorePremiumSheet from "../common/ExplorePremiumSheet";
import { SANGAM_TOKENS } from "../../theme/theme";

interface HomeUserTableProps {
  userProfile?: any;
  receivedCount?: number;
  receivedProfiles?: any[];
}

const HomeUserTable = ({
  userProfile,
  receivedCount = 0,
  receivedProfiles = [],
}: HomeUserTableProps) => {
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          p: { xs: 2.25, sm: 3 },
          borderRadius: "16px",
          border: `1px solid ${SANGAM_TOKENS.champagneGold}`,
          background: "linear-gradient(135deg, #FDF3DC 0%, #FFFDF9 60%, #FBE9ED 100%)",
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 0.75 }}>
            <Chip
              icon={
                <WorkspacePremium
                  sx={{ fontSize: "15px !important", color: `${SANGAM_TOKENS.inkPrimary} !important` }}
                />
              }
              label="FREE TIER"
              size="small"
              sx={{
                backgroundColor: SANGAM_TOKENS.champagneGold,
                color: SANGAM_TOKENS.inkPrimary,
                fontWeight: 800,
                fontSize: "0.7rem",
              }}
            />
            {receivedCount > 0 && (
              <Chip
                icon={
                  <FavoriteRounded
                    sx={{ fontSize: "14px !important", color: `${SANGAM_TOKENS.sindoorRose} !important` }}
                  />
                }
                label={`${receivedCount} pending interest${receivedCount === 1 ? "" : "s"} waiting`}
                size="small"
                sx={{
                  backgroundColor: SANGAM_TOKENS.sindoorTint,
                  color: SANGAM_TOKENS.sindoorRose,
                  fontWeight: 700,
                  fontSize: "0.72rem",
                }}
              />
            )}
          </Box>

          <Typography
            variant="h6"
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              color: SANGAM_TOKENS.inkPrimary,
              fontSize: { xs: "1.15rem", sm: "1.35rem" },
            }}
          >
            Explore Silver &amp; Premium Plans
          </Typography>
          <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.88rem", mt: 0.35 }}>
            Unlock unlimited Express Interest, verified family contacts, and priority visibility starting at ₹999.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<LockOpenOutlined />}
          onClick={() => setSheetOpen(true)}
          sx={{
            minHeight: 46,
            px: 3,
            borderRadius: "12px",
            backgroundColor: SANGAM_TOKENS.midnightInk,
            color: "#FFFFFF",
            fontWeight: 700,
            whiteSpace: "nowrap",
            width: { xs: "100%", md: "auto" },
            "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
          }}
        >
          Explore Premium
        </Button>
      </Paper>

      <ExplorePremiumSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        userProfile={userProfile}
        receivedCount={receivedCount}
        receivedProfiles={receivedProfiles}
      />
    </>
  );
};

export default HomeUserTable;
