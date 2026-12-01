import React from "react";
import { Box, CircularProgress, Typography } from "@mui/material";

export const PageBlurLoader: React.FC<{ message?: string }> = ({
  message = "Loading...",
}) => {
  return (
    <Box
      sx={{
        position: "relative",
        minHeight: "55vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "16px",
        overflow: "hidden",
      }}
    >
      {/* Glassmorphic Frosted Blur Backdrop */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backdropFilter: "blur(8px)",
          backgroundColor: "rgba(248, 250, 252, 0.65)",
          zIndex: 1,
        }}
      />

      {/* Floating Modern Loader Card */}
      <Box
        sx={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 1.5,
          p: 3,
          borderRadius: "16px",
          backgroundColor: "rgba(255, 255, 255, 0.88)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(226, 232, 240, 0.8)",
          boxShadow: "0 10px 30px rgba(128, 0, 0, 0.08)",
          animation: "fadeIn 0.2s ease-in-out",
          "@keyframes fadeIn": {
            from: { opacity: 0, transform: "scale(0.96)" },
            to: { opacity: 1, transform: "scale(1)" },
          },
        }}
      >
        <Box
          sx={{
            position: "relative",
            width: 48,
            height: 48,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Subtle gold track */}
          <CircularProgress
            variant="determinate"
            value={100}
            size={46}
            thickness={3.5}
            sx={{
              color: "rgba(212, 175, 55, 0.25)",
              position: "absolute",
            }}
          />
          {/* Royal Maroon Spinner */}
          <CircularProgress
            variant="indeterminate"
            disableShrink
            size={46}
            thickness={4}
            sx={{
              color: "#800000",
              animationDuration: "800ms",
              "& .MuiCircularProgress-circle": {
                strokeLinecap: "round",
              },
            }}
          />
        </Box>

        <Typography
          variant="body2"
          sx={{
            color: "#1E293B",
            fontWeight: 700,
            fontSize: "0.86rem",
            letterSpacing: "0.2px",
          }}
        >
          {message}
        </Typography>
      </Box>
    </Box>
  );
};

export default PageBlurLoader;
