import React from "react";
import { Box, Chip, Paper, Tab, Tabs, Typography } from "@mui/material";
import { SANGAM_TOKENS } from "../../../theme/theme";

export interface HubTabItem {
  value: string;
  label: string;
  badgeCount?: number;
}

interface AdminFolioHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  tabs?: HubTabItem[];
  activeTab?: string;
  onTabChange?: (nextTab: string) => void;
  rightSlot?: React.ReactNode;
}

const AdminFolioHeader: React.FC<AdminFolioHeaderProps> = ({
  eyebrow = "Girija Kalyana Desk",
  title,
  subtitle,
  tabs,
  activeTab,
  onTabChange,
  rightSlot,
}) => {
  return (
    <Paper
      elevation={0}
      sx={{
        mb: 2.5,
        borderRadius: "14px",
        backgroundColor: SANGAM_TOKENS.card,
        border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
        borderTop: `3px solid ${SANGAM_TOKENS.champagneGold}`,
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          pt: { xs: 2, sm: 2.5 },
          pb: tabs && tabs.length > 0 ? 1.5 : { xs: 2, sm: 2.5 },
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 1.5,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="caption"
            sx={{
              display: "block",
              color: SANGAM_TOKENS.champagneText,
              fontWeight: 700,
              fontSize: "0.7rem",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              mb: 0.25,
            }}
          >
            {eyebrow}
          </Typography>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 700,
              fontSize: { xs: "1.3rem", sm: "1.55rem" },
              color: SANGAM_TOKENS.midnightInk,
              lineHeight: 1.25,
            }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              variant="body2"
              sx={{
                color: SANGAM_TOKENS.inkMuted,
                mt: 0.5,
                fontSize: "0.88rem",
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>

        {rightSlot && <Box sx={{ flexShrink: 0 }}>{rightSlot}</Box>}
      </Box>

      {tabs && tabs.length > 0 && onTabChange && (
        <Box
          sx={{
            px: { xs: 1, sm: 2 },
            backgroundColor: SANGAM_TOKENS.sandSoft,
            borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          }}
        >
          <Tabs
            value={activeTab}
            onChange={(_, val) => onTabChange(val)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
              minHeight: 44,
              "& .MuiTabs-indicator": {
                height: 3,
                backgroundColor: SANGAM_TOKENS.champagneGold,
                borderRadius: "3px 3px 0 0",
              },
              "& .MuiTab-root": {
                textTransform: "none",
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 600,
                fontSize: "0.88rem",
                minHeight: 44,
                color: SANGAM_TOKENS.inkMuted,
                px: { xs: 1.5, sm: 2 },
                "&.Mui-selected": {
                  color: SANGAM_TOKENS.midnightInk,
                  fontWeight: 700,
                },
              },
            }}
          >
            {tabs.map((tab) => (
              <Tab
                key={tab.value}
                value={tab.value}
                label={
                  <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}>
                    <span>{tab.label}</span>
                    {typeof tab.badgeCount === "number" && tab.badgeCount > 0 && (
                      <Chip
                        size="small"
                        label={tab.badgeCount > 99 ? "99+" : tab.badgeCount}
                        sx={{
                          height: 20,
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          backgroundColor: SANGAM_TOKENS.sindoorTint,
                          color: SANGAM_TOKENS.sindoorRose,
                        }}
                      />
                    )}
                  </Box>
                }
              />
            ))}
          </Tabs>
        </Box>
      )}
    </Paper>
  );
};

export default AdminFolioHeader;
