import React, { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Typography,
} from "@mui/material";
import {
  FaBriefcase,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { calculateAge, isSilverOrPremiumUser } from "../../utils/common";

interface UserCardProps {
  profile?: any;
  connection?: any;
  onViewMore?: (profile?: any) => void;
  onCancelRequest?: (interestId?: any) => void;
  onRemoveConnection?: (interestId?: any) => void;
  interestId?: any;
  showCancelButton?: boolean;
  onResponse?: (regNo?: any, accepted?: boolean) => void;
  showResponseButtons?: boolean;
  showRemoveButton?: boolean;
}

const UserCard: React.FC<UserCardProps> = ({
  profile,
  connection = null,
  onViewMore = () => {},
  onCancelRequest = () => {},
  onRemoveConnection = () => {},
  interestId = null,
  showCancelButton = false,
  onResponse = () => {},
  showResponseButtons = false,
  showRemoveButton = false,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [profile?.image]);

  const age = calculateAge(profile?.date_of_birth) ?? profile?.age;
  const isPremium = isSilverOrPremiumUser(
    profile?.type_of_user || profile?.type_of_use || profile?.user_role
  );
  const displayName =
    profile?.full_name ||
    profile?.fullname ||
    `${profile?.first_name || ""} ${profile?.last_name || ""}`.trim() ||
    profile?.first_name ||
    "Member";

  const userInitial = displayName.charAt(0).toUpperCase() || "M";
  const locationString =
    [profile?.city, profile?.state, profile?.country].filter(Boolean).join(", ") ||
    "Location not specified";
  const hasPhoto = Boolean(profile?.image) && !imgError;

  return (
    <Card
      sx={{
        width: "100%",
        maxWidth: { xs: 360, sm: "100%" },
        mx: "auto",
        height: "100%",
        borderRadius: "8px",
        boxShadow: "0 2px 10px rgba(120, 53, 15, 0.06)",
        border: "1px solid rgba(197, 160, 89, 0.55)",
        overflow: "hidden",
        transition: "box-shadow 0.2s ease, border-color 0.2s ease",
        "&:hover": {
          boxShadow: "0 8px 20px rgba(120, 53, 15, 0.12)",
          borderColor: "#B45309",
        },
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
        },
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        position: "relative",
        background: "#FFFDF7",
      }}
    >
      {/* Sandalwood Heritage Top Band */}
      <Box
        sx={{
          width: "100%",
          height: { xs: 62, sm: 84 },
          flexShrink: 0,
          backgroundColor: "#78350F",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          px: { xs: 1, sm: 1.5 },
          pt: { xs: 0.9, sm: 1.25 },
          position: "relative",
        }}
      >
        {profile?.registration_no ? (
          <Box
            sx={{
              px: { xs: 0.55, sm: 0.8 },
              py: 0.18,
              borderRadius: "4px",
              backgroundColor: "rgba(45, 24, 16, 0.72)",
              border: "1px solid rgba(253, 230, 138, 0.45)",
              color: "#FEF3C7",
              fontSize: { xs: "0.58rem", sm: "0.66rem" },
              fontWeight: 700,
              fontFamily: "monospace",
            }}
          >
            {profile.registration_no}
          </Box>
        ) : (
          <Box />
        )}

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
          {isPremium && (
            <Chip
              label="Premium"
              size="small"
              sx={{
                height: { xs: 18, sm: 21 },
                fontSize: { xs: "0.56rem", sm: "0.65rem" },
                fontWeight: 700,
                backgroundColor: "#FEF3C7",
                color: "#78350F",
                border: "1px solid #C5A059",
                borderRadius: "4px",
                "& .MuiChip-label": { px: { xs: 0.55, sm: 0.9 } },
              }}
            />
          )}
          {connection && (
            <Box
              sx={{
                backgroundColor:
                  connection?.direction === "sent" ? "#1976d2" : "#2e7d32",
                color: "white",
                borderRadius: "4px",
                px: { xs: 0.45, sm: 0.65 },
                height: { xs: 18, sm: 21 },
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: { xs: "0.58rem", sm: "0.65rem" },
                fontWeight: 700,
                border: "1px solid #FFFDF7",
              }}
              title={
                connection?.direction === "sent"
                  ? "Request Sent"
                  : "Request Received"
              }
            >
              {connection?.direction === "sent" ? "Sent" : "Received"}
            </Box>
          )}
        </Box>
      </Box>

      {/* Centered Medallion Portrait */}
      <Box
        onClick={() => onViewMore(profile)}
        sx={{
          mt: { xs: "-38px", sm: "-52px" },
          mb: { xs: 0.85, sm: 1.25 },
          zIndex: 2,
          cursor: "pointer",
          position: "relative",
        }}
      >
        <Box
          sx={{
            width: { xs: 76, sm: 104 },
            height: { xs: 76, sm: 104 },
            borderRadius: "50%",
            border: "3px solid #FFFDF7",
            boxShadow: "0 0 0 2px #C5A059, 0 6px 16px rgba(120, 53, 15, 0.18)",
            overflow: "hidden",
            backgroundColor: "#FEF3C7",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {hasPhoto ? (
            <Box
              component="img"
              src={profile.image}
              alt={displayName}
              loading="lazy"
              onError={() => setImgError(true)}
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 20%",
                display: "block",
              }}
            />
          ) : (
            <Avatar
              sx={{
                width: "100%",
                height: "100%",
                backgroundColor: "#9A3412",
                color: "#FEF3C7",
                fontSize: "2.25rem",
                fontWeight: 700,
              }}
            >
              {userInitial}
            </Avatar>
          )}
        </Box>
      </Box>

      {/* Centered Heritage Content */}
      <CardContent
        sx={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          flex: 1,
          px: { xs: 1.15, sm: 2.25 },
          pt: 0,
          pb: { xs: "12px !important", sm: "18px !important" },
          textAlign: "center",
        }}
      >
        <Typography
          sx={{
            fontWeight: 800,
            fontSize: { xs: "0.88rem", sm: "1.08rem" },
            color: "#2D1810",
            lineHeight: 1.25,
            maxWidth: "100%",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            mb: 0.6,
          }}
          title={displayName}
        >
          {displayName}
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: { xs: 0.45, sm: 0.75 }, mb: { xs: 0.9, sm: 1.35 }, flexWrap: "wrap" }}>
          <Chip
            label={`${age || "N/A"} Yrs`}
            size="small"
            sx={{
              height: { xs: 19, sm: 23 },
              fontSize: { xs: "0.64rem", sm: "0.74rem" },
              fontWeight: 700,
              backgroundColor: "#FEF3C7",
              color: "#78350F",
              border: "1px solid rgba(197, 160, 89, 0.6)",
              borderRadius: "4px",
              "& .MuiChip-label": { px: { xs: 0.65, sm: 1 } },
            }}
          />
          {profile?.height && (
            <Chip
              label={profile.height}
              size="small"
              sx={{
                height: { xs: 19, sm: 23 },
                fontSize: { xs: "0.64rem", sm: "0.74rem" },
                fontWeight: 600,
                backgroundColor: "#FAF3E6",
                color: "#5C4033",
                borderRadius: "4px",
                "& .MuiChip-label": { px: { xs: 0.65, sm: 1 } },
              }}
            />
          )}
        </Box>

        {/* Centered Occupation & City */}
        <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 0.45, mb: { xs: 1, sm: 1.5 } }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.55, minWidth: 0 }}>
            <FaBriefcase size={11} color="#B45309" style={{ flexShrink: 0 }} />
            <Typography
              variant="body2"
              sx={{
                color: "#3F2618",
                fontSize: { xs: "0.7rem", sm: "0.83rem" },
                fontWeight: 600,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {profile?.occupation || "Occupation not specified"}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.55, minWidth: 0 }}>
            <FaMapMarkerAlt size={11} color="#9A3412" style={{ flexShrink: 0 }} />
            <Typography
              variant="body2"
              sx={{
                color: "#6B4F3E",
                fontSize: { xs: "0.68rem", sm: "0.8rem" },
                fontWeight: 500,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {locationString}
            </Typography>
          </Box>
        </Box>

        {/* Warm Parchment Info Strip */}
        <Box
          sx={{
            width: "100%",
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: { xs: 0.5, sm: 1 },
            backgroundColor: "#FAF3E6",
            borderRadius: "6px",
            border: "1px solid rgba(197, 160, 89, 0.45)",
            py: { xs: 0.65, sm: 0.9 },
            px: { xs: 0.6, sm: 1 },
            mb: { xs: 1, sm: 1.75 },
          }}
        >
          <ProfileInfo label="Religion" value={profile?.religion || "N/A"} />
          <ProfileInfo label="Caste" value={profile?.caste || "N/A"} />
        </Box>

        {/* Action Buttons */}
        <Box display="flex" justifyContent="center" gap={{ xs: 0.6, sm: 1 }} width="100%" mt="auto" flexWrap="wrap">
          {showResponseButtons && (
            <Box sx={{ display: "flex", gap: { xs: 0.6, sm: 1 }, width: "100%", mb: 0.5 }}>
              <Button
                fullWidth
                variant="outlined"
                sx={{
                  color: "#78350F",
                  borderColor: "rgba(120, 53, 15, 0.45)",
                  fontWeight: 600,
                  textTransform: "none",
                  borderRadius: "6px",
                  fontSize: { xs: "0.7rem", sm: "0.82rem" },
                  py: { xs: 0.5, sm: 0.7 },
                  minWidth: 0,
                  flex: 1,
                  "&:hover": {
                    backgroundColor: "rgba(120, 53, 15, 0.08)",
                    borderColor: "#78350F",
                  },
                }}
                onClick={() => onResponse(profile?.registration_no, false)}
              >
                Reject
              </Button>
              <Button
                fullWidth
                variant="contained"
                sx={{
                  backgroundColor: "#B45309",
                  color: "#fff",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: "6px",
                  fontSize: { xs: "0.7rem", sm: "0.82rem" },
                  py: { xs: 0.5, sm: 0.7 },
                  minWidth: 0,
                  flex: 1,
                  boxShadow: "none",
                  "&:hover": { backgroundColor: "#9A3412", boxShadow: "none" },
                }}
                onClick={() => onResponse(profile?.registration_no, true)}
              >
                Accept
              </Button>
            </Box>
          )}

          <Button
            fullWidth
            variant="contained"
            onClick={() => onViewMore(profile)}
            sx={{
              backgroundColor: "#78350F",
              "&:hover": {
                backgroundColor: "#5C280B",
                boxShadow: "none",
              },
              borderRadius: "6px",
              py: { xs: 0.65, sm: 0.95 },
              textTransform: "none",
              fontWeight: 600,
              fontSize: { xs: "0.74rem", sm: "0.88rem" },
              color: "#FFFDF7",
              boxShadow: "none",
            }}
          >
            View Details
          </Button>

          {showRemoveButton && (
            <Button
              fullWidth
              variant="outlined"
              onClick={() => onRemoveConnection(interestId)}
              sx={{
                flex: 1,
                borderRadius: "6px",
                py: 0.85,
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.8rem",
                backgroundColor: "#d32f2f",
                color: "#fff",
                borderColor: "#d32f2f",
                "&:hover": { backgroundColor: "#b71c1c" },
              }}
            >
              Remove Connection
            </Button>
          )}

          {showCancelButton && (
            <Button
              fullWidth
              variant="outlined"
              onClick={() => onCancelRequest(interestId)}
              sx={{
                flex: 1,
                borderRadius: "6px",
                py: 0.85,
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.8rem",
                color: "#78350F",
                borderColor: "rgba(197, 160, 89, 0.7)",
                "&:hover": { backgroundColor: "#FAF3E6" },
              }}
            >
              Cancel Request
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default UserCard;

export const ProfileInfo = ({
  label,
  value,
}: {
  label: string;
  value?: any;
  font?: boolean;
}) => (
  <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 0 }}>
    <Typography
      variant="caption"
      sx={{
        fontWeight: 700,
        color: "#9A3412",
        fontSize: "0.64rem",
        letterSpacing: "0.5px",
        textTransform: "uppercase",
      }}
    >
      {label}
    </Typography>
    <Typography
      variant="body2"
      sx={{
        color: "#2D1810",
        fontWeight: 700,
        fontSize: "0.8rem",
        width: "100%",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        textAlign: "center",
      }}
      title={value ? String(value) : "N/A"}
    >
      {value || "N/A"}
    </Typography>
  </Box>
);
