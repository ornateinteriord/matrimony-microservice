import React from "react";
import { Box, Paper, Skeleton } from "@mui/material";
import { SANGAM_TOKENS } from "../../theme/theme";

interface TabContentSkeletonProps {
  variant?: "grid" | "dashboard";
  count?: number;
}

export const TabContentSkeleton: React.FC<TabContentSkeletonProps> = ({
  variant = "grid",
  count = 6,
}) => {
  return (
    <Box sx={{ py: { xs: 1, sm: 2 }, width: "100%" }}>
      {variant === "dashboard" ? (
        <Skeleton
          variant="rounded"
          height={148}
          sx={{ borderRadius: "18px", mb: 3, bgcolor: "rgba(136, 19, 55, 0.08)" }}
        />
      ) : (
        <Box sx={{ mb: 2.25 }}>
          <Skeleton variant="text" width={220} height={36} sx={{ bgcolor: "rgba(136, 19, 55, 0.08)" }} />
          <Skeleton variant="text" width={310} height={20} sx={{ bgcolor: "rgba(136, 19, 55, 0.05)" }} />
        </Box>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(3, minmax(0, 1fr))",
            xl: "repeat(4, minmax(0, 1fr))",
          },
          gap: { xs: 1.75, sm: 2.25 },
          width: "100%",
        }}
      >
        {Array.from({ length: count }).map((_, idx) => (
          <Paper
            key={idx}
            elevation={0}
            sx={{
              borderRadius: "18px",
              overflow: "hidden",
              border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
              backgroundColor: SANGAM_TOKENS.card,
            }}
          >
            <Skeleton variant="rectangular" height={210} sx={{ bgcolor: "rgba(136, 19, 55, 0.07)" }} />
            <Box sx={{ p: 2 }}>
              <Skeleton variant="text" width="72%" height={26} />
              <Skeleton variant="text" width="54%" height={20} />
              <Skeleton variant="text" width="84%" height={18} sx={{ mb: 1.5 }} />
              <Box sx={{ display: "flex", gap: 1 }}>
                <Skeleton variant="rounded" width="50%" height={36} sx={{ borderRadius: "10px" }} />
                <Skeleton variant="rounded" width="50%" height={36} sx={{ borderRadius: "10px" }} />
              </Box>
            </Box>
          </Paper>
        ))}
      </Box>
    </Box>
  );
};

export default TabContentSkeleton;
