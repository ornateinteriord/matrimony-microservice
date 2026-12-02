import React, { useEffect, useState } from "react";
import {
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
  FaUserShield,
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
        maxWidth: { xs: 370, sm: "100%" },
        mx: "auto",
        height: "100%",
        borderRadius: "8px",
        boxShadow: "0 2px 10px rgba(128, 0, 0, 0.06)",
        border: "1px solid rgba(128, 0, 0, 0.16)",
        overflow: "hidden",
        transition: "box-shadow 0.2s ease, border-color 0.2s ease",
        "&:hover": {
          boxShadow: "0 8px 20px rgba(128, 0, 0, 0.12)",
          borderColor: "#800000",
        },
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
        },
        display: "flex",
        flexDirection: "column",
        position: "relative",
        background: "#FFFFFF",
      }}
    >
      {/* Top Navbar Maroon Accent Bar */}
      <Box
        sx={{
          height: "3px",
          width: "100%",
          backgroundColor: "#800000",
          flexShrink: 0,
        }}
      />

      {/* Header Above Image */}
      <Box
        sx={{
          px: { xs: 1.15, sm: 2 },
          pt: { xs: 1, sm: 1.5 },
          pb: { xs: 0.75, sm: 1.1 },
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: { xs: 0.5, sm: 1 },
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: { xs: "0.86rem", sm: "1.02rem" },
              color: "#1E1B18",
              lineHeight: 1.25,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
            title={displayName}
          >
            {displayName}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.45, sm: 0.75 }, mt: 0.35, flexWrap: "wrap" }}>
            {profile?.registration_no && (
              <Box
                component="span"
                sx={{
                  px: { xs: 0.5, sm: 0.75 },
                  py: 0.1,
                  borderRadius: "4px",
                  backgroundColor: "#FEF2F2",
                  border: "1px solid rgba(128, 0, 0, 0.2)",
                  color: "#800000",
                  fontSize: { xs: "0.6rem", sm: "0.68rem" },
                  fontWeight: 700,
                  fontFamily: "monospace",
                }}
              >
                {profile.registration_no}
              </Box>
            )}
            <Typography
              variant="caption"
              sx={{
                color: "#5C4D4D",
                fontWeight: 600,
                fontSize: { xs: "0.66rem", sm: "0.76rem" },
              }}
            >
              {age ? `${age} yrs` : "N/A"}
              {profile?.height ? `, ${profile.height}` : ""}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.4, flexShrink: 0 }}>
          {isPremium && (
            <Chip
              label="Premium"
              size="small"
              sx={{
                height: { xs: 18, sm: 21 },
                fontSize: { xs: "0.56rem", sm: "0.66rem" },
                fontWeight: 700,
                backgroundColor: "#800000",
                color: "#FFF8E7",
                border: "1px solid #D4AF37",
                borderRadius: "4px",
                "& .MuiChip-label": { px: { xs: 0.6, sm: 0.9 } },
              }}
            />
          )}
          {connection && (
            <Box
              sx={{
                backgroundColor:
                  connection?.direction === "sent" ? "#800000" : "#B45309",
                color: "#ffffff",
                borderRadius: "4px",
                px: { xs: 0.45, sm: 0.65 },
                height: { xs: 18, sm: 21 },
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: { xs: "0.58rem", sm: "0.65rem" },
                fontWeight: 700,
              }}
              title={
                connection?.direction === "sent"
                  ? "You sent this request"
                  : "You accepted this request"
              }
            >
              {connection?.direction === "sent" ? "Sent" : "Received"}
            </Box>
          )}
        </Box>
      </Box>

      {/* Rectangular Framed Portrait */}
      <Box sx={{ px: { xs: 1.15, sm: 2 } }}>
        <Box
          onClick={() => onViewMore(profile)}
          sx={{
            position: "relative",
            width: "100%",
            height: { xs: 145, sm: 200 },
            borderRadius: "6px",
            overflow: "hidden",
            cursor: "pointer",
            border: "1px solid rgba(212, 175, 55, 0.55)",
            backgroundColor: "#660000",
          }}
        >
          {hasPhoto ? (
            <Box
              component="img"
              className="kalyana-portrait-img"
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
            <Box
              sx={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 1.1,
                px: 2,
                backgroundColor: "#660000",
              }}
            >
              <Box
                sx={{
                  width: { xs: 54, sm: 72 },
                  height: { xs: 54, sm: 72 },
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  border: "1.5px solid #D4AF37",
                  color: "#FDE68A",
                  fontSize: { xs: "1.45rem", sm: "1.9rem" },
                  fontWeight: 700,
                }}
              >
                {userInitial}
              </Box>
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.6,
                  px: 1.1,
                  py: 0.3,
                  borderRadius: "4px",
                  backgroundColor: "rgba(0, 0, 0, 0.25)",
                  border: "1px solid rgba(212, 175, 55, 0.45)",
                }}
              >
                <FaUserShield size={11} color="#FDE68A" />
                <Typography
                  variant="caption"
                  sx={{
                    color: "#FFF8E7",
                    fontSize: "0.68rem",
                    fontWeight: 600,
                  }}
                >
                  {profile?.image_verification === "active"
                    ? "Verified Portrait"
                    : "Photo on Request"}
                </Typography>
              </Box>
            </Box>
          )}
        </Box>
      </Box>

      {/* Body Content */}
      <CardContent
        sx={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          px: { xs: 1.15, sm: 2 },
          pt: { xs: 1, sm: 1.4 },
          pb: { xs: "11px !important", sm: "16px !important" },
          flexGrow: 1,
        }}
      >
        {/* Religion & Caste Tags */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            gap: { xs: 0.45, sm: 0.75 },
            flexWrap: "wrap",
            mb: { xs: 0.85, sm: 1.25 },
          }}
        >
          <Chip
            label={profile?.religion || "Hindu"}
            size="small"
            sx={{
              height: { xs: 19, sm: 22 },
              fontSize: { xs: "0.63rem", sm: "0.72rem" },
              fontWeight: 600,
              backgroundColor: "#FEF2F2",
              color: "#800000",
              border: "1px solid rgba(128, 0, 0, 0.18)",
              borderRadius: "4px",
              "& .MuiChip-label": { px: { xs: 0.7, sm: 1 } },
            }}
          />
          {profile?.caste && (
            <Chip
              label={profile.caste}
              size="small"
              sx={{
                height: { xs: 19, sm: 22 },
                maxWidth: { xs: 105, sm: 145 },
                fontSize: { xs: "0.63rem", sm: "0.72rem" },
                fontWeight: 600,
                backgroundColor: "#FFFBEB",
                color: "#854D0E",
                border: "1px solid rgba(212, 175, 55, 0.45)",
                borderRadius: "4px",
                "& .MuiChip-label": { px: { xs: 0.7, sm: 1 } },
              }}
            />
          )}
        </Box>

        {/* Occupation & Location */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: { xs: 0.4, sm: 0.55 },
            px: { xs: 0.85, sm: 1.25 },
            py: { xs: 0.65, sm: 0.95 },
            borderRadius: "6px",
            backgroundColor: "#FAF6F0",
            border: "1px solid rgba(212, 175, 55, 0.35)",
            mb: { xs: 1, sm: 1.5 },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, minWidth: 0 }}>
            <FaBriefcase size={11} color="#800000" style={{ flexShrink: 0 }} />
            <Typography
              variant="body2"
              sx={{
                color: "#1E1B18",
                fontWeight: 600,
                fontSize: { xs: "0.7rem", sm: "0.82rem" },
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
              title={profile?.occupation || "Not specified"}
            >
              {profile?.occupation || "Occupation not specified"}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, minWidth: 0 }}>
            <FaMapMarkerAlt size={11} color="#800000" style={{ flexShrink: 0 }} />
            <Typography
              variant="body2"
              sx={{
                color: "#5C4D4D",
                fontWeight: 500,
                fontSize: { xs: "0.68rem", sm: "0.8rem" },
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
              title={locationString}
            >
              {locationString}
            </Typography>
          </Box>
        </Box>

        {/* Action Buttons */}
        <Box
          display="flex"
          justifyContent="center"
          gap={{ xs: 0.6, sm: 1 }}
          width="100%"
          mt="auto"
          flexWrap="wrap"
        >
          {showResponseButtons && (
            <Box sx={{ display: "flex", gap: { xs: 0.6, sm: 1 }, width: "100%", mb: 0.5 }}>
              <Button
                fullWidth
                variant="outlined"
                sx={{
                  color: "#dc2626",
                  borderColor: "rgba(220, 38, 38, 0.4)",
                  fontWeight: 600,
                  textTransform: "none",
                  borderRadius: "6px",
                  fontSize: { xs: "0.7rem", sm: "0.82rem" },
                  py: { xs: 0.5, sm: 0.7 },
                  minWidth: 0,
                  flex: 1,
                  "&:hover": {
                    backgroundColor: "rgba(220, 38, 38, 0.06)",
                    borderColor: "#dc2626",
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
                  backgroundColor: "#D4AF37",
                  color: "#1E1B18",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: "6px",
                  fontSize: { xs: "0.7rem", sm: "0.82rem" },
                  py: { xs: 0.5, sm: 0.7 },
                  minWidth: 0,
                  flex: 1,
                  boxShadow: "none",
                  "&:hover": {
                    backgroundColor: "#B89225",
                    boxShadow: "none",
                  },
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
              backgroundColor: "#800000",
              "&:hover": {
                backgroundColor: "#660000",
                boxShadow: "none",
              },
              color: "#ffffff",
              borderRadius: "6px",
              py: { xs: 0.65, sm: 0.95 },
              textTransform: "none",
              fontWeight: 600,
              fontSize: { xs: "0.74rem", sm: "0.88rem" },
              boxShadow: "none",
            }}
          >
            View Profile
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
                color: "#dc2626",
                borderColor: "rgba(220, 38, 38, 0.4)",
                "&:hover": {
                  background: "rgba(220, 38, 38, 0.06)",
                  borderColor: "#dc2626",
                },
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
                color: "#5C4D4D",
                borderColor: "#CBD5E1",
                "&:hover": {
                  background: "rgba(128, 0, 0, 0.05)",
                  borderColor: "#800000",
                },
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

export const ProfileInfo = ({ label, value }: { label: string; value?: any }) => (
  <Box
    sx={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      px: 0.75,
      minWidth: 0,
    }}
  >
    <Typography
      variant="caption"
      sx={{
        fontWeight: 700,
        color: "#800000",
        fontSize: "0.64rem",
        letterSpacing: "0.55px",
        textTransform: "uppercase",
        lineHeight: 1.2,
      }}
    >
      {label}
    </Typography>
    <Typography
      variant="body2"
      sx={{
        color: "#1E1B18",
        fontWeight: 700,
        fontSize: "0.8rem",
        width: "100%",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        textAlign: "center",
        mt: 0.2,
      }}
      title={value ? String(value) : "N/A"}
    >
      {value || "N/A"}
    </Typography>
  </Box>
);
