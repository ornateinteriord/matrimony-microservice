import { Box, CircularProgress, Typography } from "@mui/material";

export const isSilverOrPremiumUser = (role = " ") => {
  const normalizedRole = role.toLowerCase();
  return normalizedRole === "silveruser" || normalizedRole === "premiumuser";
};

export const LoadingTextSpinner = ({ text = "Loading..." }: { text?: string }) => {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 1.5,
        minHeight: "260px",
        width: "100%",
        py: 4,
      }}
    >
      <Box sx={{ position: "relative", width: 50, height: 50, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <CircularProgress
          size={46}
          thickness={4}
          sx={{
            color: "#800000",
            "& .MuiCircularProgress-circle": {
              strokeLinecap: "round",
            },
          }}
        />
      </Box>
      <Typography
        variant="body2"
        sx={{
          color: "#4B5563",
          fontWeight: 500,
          letterSpacing: "0.02em",
          fontSize: "14px",
        }}
      >
        {text}
      </Typography>
    </Box>
  );
};

export const calculateAge = (dob: any) => {
  if (!dob) return null;

  let year: number;
  let month: number;
  let day: number;

  if (dob instanceof Date) {
    if (Number.isNaN(dob.getTime())) return null;
    year = dob.getFullYear();
    month = dob.getMonth() + 1;
    day = dob.getDate();
  } else {
    const raw = String(dob).trim();
    if (!raw) return null;
    const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(raw);
    const dmyMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(raw);

    if (isoMatch) {
      year = parseInt(isoMatch[1], 10);
      month = parseInt(isoMatch[2], 10);
      day = parseInt(isoMatch[3], 10);
    } else if (dmyMatch) {
      const first = parseInt(dmyMatch[1], 10);
      const second = parseInt(dmyMatch[2], 10);
      year = parseInt(dmyMatch[3], 10);
      if (second <= 12) {
        day = first;
        month = second;
      } else {
        month = first;
        day = second;
      }
    } else {
      const parsed = new Date(raw);
      if (Number.isNaN(parsed.getTime())) return null;
      year = parsed.getFullYear();
      month = parsed.getMonth() + 1;
      day = parsed.getDate();
    }
  }

  const today = new Date();
  let age = today.getFullYear() - year;
  const m = today.getMonth() + 1 - month;
  if (m < 0 || (m === 0 && today.getDate() < day)) age--;
  return age >= 1 && age <= 120 ? age : null;
};

export const hasProfilePicture = (profile: any) => {
  const img = typeof profile?.image === "string" ? profile.image.trim() : "";
  return img.length > 0 && img !== "null" && img !== "undefined";
};

export const sortProfilesByPhotoFirst = <T,>(profiles: T[] = []): T[] =>
  [...profiles].sort((a, b) => Number(hasProfilePicture(b)) - Number(hasProfilePicture(a)));

export const matchesGenderFilter = (profileGender: any, selectedStatus: string) => {
  if (!selectedStatus || selectedStatus === "all") return true;
  const g = String(profileGender || "").trim().toLowerCase();
  const s = selectedStatus.trim().toLowerCase();
  if (s === "bridegroom" || s === "groom" || s === "male") {
    return g === "bridegroom" || g === "groom" || g === "male";
  }
  if (s === "bride" || s === "female") {
    return g === "bride" || g === "female";
  }
  return g === s;
};

export const singleRowPaginationSx = {
  maxWidth: "100%",
  overflowX: "auto",
  "& .MuiPagination-ul": {
    flexWrap: "nowrap",
    justifyContent: "center",
  },
  "& .MuiPaginationItem-root": {
    minWidth: { xs: 28, sm: 32 },
    height: { xs: 28, sm: 32 },
    fontWeight: 600,
    fontSize: { xs: "0.78rem", sm: "0.88rem" },
    margin: { xs: "0 1.5px", sm: "0 3px" },
    borderRadius: "6px",
    border: "1px solid #E2E8F0",
    color: "#334155",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "rgba(128, 0, 0, 0.08)",
      borderColor: "#800000",
      color: "#800000",
    },
    "&.Mui-selected": {
      backgroundColor: "#800000 !important",
      color: "#ffffff !important",
      borderColor: "#800000",
      fontWeight: 700,
      "&:hover": {
        backgroundColor: "#660000 !important",
      },
    },
  },
};
