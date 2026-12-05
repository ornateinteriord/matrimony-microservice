import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  LinearProgress,
  Paper,
  Typography,
} from "@mui/material";
import {
  AutoAwesome,
  CheckCircleOutline,
  ArrowForward,
  AddCircleOutline,
} from "@mui/icons-material";
import { computeProfileCompletion } from "../../utils/profileCompletion";
import { SANGAM_TOKENS } from "../../theme/theme";

interface ProfileCompletionCardProps {
  userProfile: any;
  variant?: "card" | "strip" | "rail";
  onEditTab?: (tabIndex: number) => void;
  onDismiss?: () => void;
}

const ProfileCompletionCard: React.FC<ProfileCompletionCardProps> = ({
  userProfile,
  variant = "card",
  onEditTab,
  onDismiss,
}) => {
  const navigate = useNavigate();
  const completion = computeProfileCompletion(userProfile);
  const { percentage, missingChips, sections } = completion;
  const isComplete = percentage >= 100;

  const handleGoToTab = (tabIndex: number) => {
    if (onEditTab) {
      onEditTab(tabIndex);
      return;
    }
    navigate(`/user/profile?tab=${tabIndex}&edit=1`);
  };

  if (variant === "rail") {
    return (
      <Box
        onClick={() => handleGoToTab(missingChips[0]?.tabIndex ?? 0)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleGoToTab(missingChips[0]?.tabIndex ?? 0);
          }
        }}
        sx={{
          mx: 1.5,
          my: 1,
          p: 1.5,
          borderRadius: "12px",
          backgroundColor: "rgba(255, 255, 255, 0.06)",
          border: "1px solid rgba(212, 175, 55, 0.28)",
          cursor: "pointer",
          transition: "background-color 0.2s ease",
          "&:hover": {
            backgroundColor: "rgba(255, 255, 255, 0.1)",
          },
          "&:focus-visible": {
            outline: "2px solid #D4AF37",
            outlineOffset: 2,
          },
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.8 }}>
          <Typography sx={{ fontSize: "0.75rem", fontWeight: 700, color: "#FFFDF9", letterSpacing: "0.04em" }}>
            PROFILE STRENGTH
          </Typography>
          <Typography
            className="ss-tabular"
            sx={{
              fontSize: "0.82rem",
              fontWeight: 800,
              color: isComplete ? "#5EEAD4" : SANGAM_TOKENS.champagneGold,
            }}
          >
            {percentage}%
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={percentage}
          aria-label={`Profile Strength ${percentage}%`}
          sx={{
            height: 6,
            borderRadius: 6,
            backgroundColor: "rgba(255,255,255,0.12)",
            "& .MuiLinearProgress-bar": {
              borderRadius: 6,
              backgroundColor: isComplete ? SANGAM_TOKENS.tulsiJade : SANGAM_TOKENS.champagneGold,
            },
          }}
        />
        <Typography
          sx={{
            mt: 0.8,
            fontSize: "0.74rem",
            color: "rgba(255,255,255,0.78)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span>
            {isComplete
              ? "Bio-data complete"
              : missingChips[0]
              ? `+${missingChips[0].points}% ${missingChips[0].label}`
              : "Review bio-data"}
          </span>
          <ArrowForward sx={{ fontSize: 14, color: SANGAM_TOKENS.champagneGold }} />
        </Typography>
      </Box>
    );
  }

  if (variant === "strip") {
    if (isComplete || missingChips.length === 0) return null;
    const topChip = missingChips[0];

    return (
      <Paper
        elevation={0}
        sx={{
          px: { xs: 1.25, sm: 1.75 },
          py: { xs: 0.65, sm: 1 },
          mb: { xs: 1, sm: 1.5 },
          borderRadius: "12px",
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          backgroundColor: SANGAM_TOKENS.champagneSoft,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          flexWrap: { xs: "nowrap", sm: "wrap" },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1, minWidth: 0 }}>
          <Box
            role="progressbar"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuetext={`${percentage}% complete`}
            sx={{
              px: 0.9,
              py: 0.25,
              borderRadius: "8px",
              backgroundColor: SANGAM_TOKENS.midnightInk,
              color: SANGAM_TOKENS.champagneGold,
              fontWeight: 800,
              fontSize: "0.72rem",
              flexShrink: 0,
            }}
            className="ss-tabular"
          >
            {percentage}%{` `}
            <Box component="span" sx={{ display: { xs: "inline", sm: "none" }, fontWeight: 600 }}>
              Strength
            </Box>
          </Box>
          <Typography
            sx={{
              display: { xs: "none", sm: "block" },
              fontSize: "0.82rem",
              fontWeight: 700,
              color: SANGAM_TOKENS.inkPrimary,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Complete bio-data for higher match rank
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexShrink: 0 }}>
          <Button
            size="small"
            variant="contained"
            onClick={() => handleGoToTab(topChip.tabIndex)}
            endIcon={<ArrowForward sx={{ fontSize: 13 }} />}
            sx={{
              minHeight: 32,
              py: 0.3,
              px: 1.1,
              fontSize: "0.72rem",
              fontWeight: 700,
              borderRadius: "8px",
              backgroundColor: SANGAM_TOKENS.midnightInk,
              color: "#FFFFFF",
              whiteSpace: "nowrap",
              "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
            }}
          >
            +{topChip.points}% {topChip.label}
          </Button>
          {onDismiss && (
            <Button
              size="small"
              onClick={onDismiss}
              aria-label="Dismiss profile strength banner"
              sx={{
                minWidth: 0,
                minHeight: 32,
                px: 0.75,
                fontSize: "0.72rem",
                color: SANGAM_TOKENS.inkMuted,
              }}
            >
              Later
            </Button>
          )}
        </Box>
      </Paper>
    );
  }

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: "16px",
        border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
        backgroundColor: SANGAM_TOKENS.card,
        boxShadow: "0 4px 20px rgba(136, 19, 55, 0.04)",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 1.5,
          mb: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: "10px",
              backgroundColor: isComplete ? SANGAM_TOKENS.tulsiTint : SANGAM_TOKENS.champagneSoft,
              color: isComplete ? SANGAM_TOKENS.tulsiJade : SANGAM_TOKENS.champagneText,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {isComplete ? <CheckCircleOutline fontSize="small" /> : <AutoAwesome fontSize="small" />}
          </Box>
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: { xs: "1.05rem", sm: "1.15rem" },
                fontWeight: 700,
                color: SANGAM_TOKENS.inkPrimary,
                lineHeight: 1.2,
              }}
            >
              Profile Strength
            </Typography>
            <Typography sx={{ fontSize: "0.82rem", color: SANGAM_TOKENS.inkMuted }}>
              {isComplete
                ? "Your matrimonial bio-data is 100% complete and ready for top visibility."
                : "Complete remaining sections to appear higher in family searches."}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.75 }}>
          <Typography
            className="ss-tabular"
            sx={{
              fontSize: { xs: "1.5rem", sm: "1.75rem" },
              fontWeight: 800,
              color: isComplete ? SANGAM_TOKENS.tulsiJade : SANGAM_TOKENS.midnightInk,
              lineHeight: 1,
            }}
          >
            {percentage}%
          </Typography>
          <Typography sx={{ fontSize: "0.76rem", fontWeight: 700, color: SANGAM_TOKENS.inkMuted }}>
            COMPLETE
          </Typography>
        </Box>
      </Box>

      <LinearProgress
        variant="determinate"
        value={percentage}
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`${percentage}% profile strength`}
        sx={{
          height: 10,
          borderRadius: 8,
          backgroundColor: SANGAM_TOKENS.sandSoft,
          mb: 2,
          "& .MuiLinearProgress-bar": {
            borderRadius: 8,
            background: isComplete
              ? SANGAM_TOKENS.tulsiJade
              : `linear-gradient(90deg, ${SANGAM_TOKENS.midnightInk} 0%, ${SANGAM_TOKENS.champagneGold} 100%)`,
          },
        }}
      />

      {/* Section breakdown pills */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(3, 1fr)", md: "repeat(6, 1fr)" },
          gap: 1,
          mb: missingChips.length > 0 ? 2 : 0,
        }}
      >
        {sections.map((sec) => {
          const done = sec.percentage >= 100;
          return (
            <Box
              key={sec.key}
              onClick={() => handleGoToTab(sec.tabIndex)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleGoToTab(sec.tabIndex);
                }
              }}
              sx={{
                p: 1,
                borderRadius: "10px",
                border: `1px solid ${done ? "rgba(21, 127, 89, 0.25)" : SANGAM_TOKENS.sandBorder}`,
                backgroundColor: done ? SANGAM_TOKENS.tulsiTint : SANGAM_TOKENS.parchment,
                cursor: "pointer",
                transition: "border-color 0.2s ease",
                "&:hover": {
                  borderColor: SANGAM_TOKENS.midnightInk,
                },
              }}
            >
              <Typography
                sx={{
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  color: done ? SANGAM_TOKENS.tulsiJade : SANGAM_TOKENS.inkMuted,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {sec.label}
              </Typography>
              <Typography
                className="ss-tabular"
                sx={{ fontSize: "0.82rem", fontWeight: 800, color: SANGAM_TOKENS.inkPrimary, mt: 0.2 }}
              >
                {sec.percentage}%
              </Typography>
            </Box>
          );
        })}
      </Box>

      {/* Actionable missing-field chips */}
      {missingChips.length > 0 && (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center" }}>
          <Typography sx={{ fontSize: "0.76rem", fontWeight: 700, color: SANGAM_TOKENS.inkMuted, mr: 0.5 }}>
            Quick boost:
          </Typography>
          {missingChips.slice(0, 4).map((chip) => (
            <Chip
              key={chip.key}
              icon={<AddCircleOutline sx={{ fontSize: "16px !important", color: `${SANGAM_TOKENS.sindoorRose} !important` }} />}
              label={`+${chip.points}% ${chip.label}`}
              onClick={() => handleGoToTab(chip.tabIndex)}
              clickable
              sx={{
                backgroundColor: SANGAM_TOKENS.sindoorTint,
                color: SANGAM_TOKENS.inkPrimary,
                border: "1px solid rgba(180, 35, 60, 0.22)",
                fontWeight: 600,
                fontSize: "0.78rem",
                height: 32,
                borderRadius: "10px",
                "&:hover": {
                  backgroundColor: "#F6D5DD",
                },
              }}
            />
          ))}
        </Box>
      )}
    </Paper>
  );
};

export default ProfileCompletionCard;
