import { Box, CircularProgress, Typography, keyframes } from "@mui/material";

export const isSilverOrPremiumUser = (role = " ") => {
  const normalizedRole = role.toLowerCase();
  return normalizedRole === "silveruser" || normalizedRole === "premiumuser";
};

export const LoadingTextSpinner = () => {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 1,
        height: "50vh",
      }}
    >
      <CircularProgress size={60} color="#000" />
      <Typography color="#000">Loading...</Typography>
    </Box>
  );
};

const pulse = keyframes`
  0% { transform: scale(0.8); opacity: 0.8; }
  50% { transform: scale(1.1); opacity: 1; box-shadow: 0 0 20px rgba(212, 175, 55, 0.6); }
  100% { transform: scale(0.8); opacity: 0.8; }
`;

export const PremiumLoader = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        minHeight: '60vh',
        width: '100%',
        background: 'transparent',
      }}
    >
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress
          size={80}
          thickness={2.5}
          sx={{
            color: '#d4af37', // Gold color for premium feel
            animationDuration: '1.5s',
          }}
        />
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: 'linear-gradient(45deg, #991b1b, #7c2d12)',
              animation: `${pulse} 2s infinite ease-in-out`,
            }}
          />
        </Box>
      </Box>
      <Typography
        variant="h6"
        sx={{
          mt: 3,
          fontFamily: '"Outfit", sans-serif',
          fontWeight: 600,
          background: 'linear-gradient(45deg, #991b1b, #d4af37)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '1px',
          animation: 'fade 1.5s infinite alternate',
          '@keyframes fade': {
            '0%': { opacity: 0.7 },
            '100%': { opacity: 1 }
          }
        }}
      >
        Curating Your Experience...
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
