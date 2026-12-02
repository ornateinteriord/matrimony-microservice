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
  FaShieldAlt,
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
        maxWidth: { xs: 380, sm: "100%" },
        mx: "auto",
        height: "100%",
        borderRadius: "8px",
        boxShadow: "0 2px 10px rgba(15, 23, 42, 0.05)",
        border: "1px solid #E2E8F0",
        overflow: "hidden",
        transition: "box-shadow 0.2s ease, border-color 0.2s ease",
        "&:hover": {
          boxShadow: "0 8px 20px rgba(30, 58, 138, 0.1)",
          borderColor: "#93C5FD",
        },
        "@media (prefers-reduced-motion: reduce)": {
          transition: "none",
        },
        display: "flex",
        flexDirection: "column",
        background: "#FFFFFF",
      }}
    >
      {/* Inset Square-Corner Photo Container */}
      <Box sx={{ p: { xs: 1, sm: 1.5 }, pb: 0 }}>
        <Box
          onClick={() => onViewMore(profile)}
          sx={{
            position: "relative",
            width: "100%",
            height: { xs: 145, sm: 205 },
            borderRadius: "6px",
            overflow: "hidden",
            cursor: "pointer",
            backgroundColor: "#EFF6FF",
            border: "1px solid #E2E8F0",
          }}
        >
          {hasPhoto ? (
            <Box
              component="img"
              className="sangam-inset-photo"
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
                backgroundColor: "#EFF6FF",
              }}
            >
              <Box
                sx={{
                  width: { xs: 54, sm: 72 },
                  height: { xs: 54, sm: 72 },
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#0B192C",
                  color: "#FFFFFF",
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
                  gap: 0.5,
                  px: 1.1,
                  py: 0.3,
                  borderRadius: "4px",
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #CBD5E1",
                }}
              >
                <FaShieldAlt size={10} color="#1D4ED8" />
                <Typography
                  variant="caption"
                  sx={{
                    color: "#334155",
                    fontSize: "0.68rem",
                    fontWeight: 600,
                  }}
                >
                  {profile?.image_verification === "active"
                    ? "Verified Member"
                    : "Photo on Request"}
                </Typography>
              </Box>
            </Box>
          )}

          {/* Top Floating Chips */}
          <Box
            sx={{
              position: "absolute",
              top: { xs: 6, sm: 10 },
              left: { xs: 6, sm: 10 },
              right: { xs: 6, sm: 10 },
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 0.5,
            }}
          >
            {profile?.registration_no ? (
              <Box
                sx={{
                  px: { xs: 0.55, sm: 0.85 },
                  py: 0.2,
                  borderRadius: "4px",
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #CBD5E1",
                  color: "#0B192C",
                  fontSize: { xs: "0.58rem", sm: "0.68rem" },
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
                    backgroundColor: "#0B192C",
                    color: "#FDE68A",
                    border: "1px solid rgba(212, 175, 55, 0.7)",
                    borderRadius: "4px",
                    "& .MuiChip-label": { px: { xs: 0.55, sm: 0.9 } },
                  }}
                />
              )}
              {connection && (
                <Box
                  sx={{
                    backgroundColor:
                      connection?.direction === "sent" ? "#1D4ED8" : "#059669",
                    color: "#ffffff",
                    borderRadius: "4px",
                    px: 0.65,
                    height: 21,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.65rem",
                    fontWeight: 700,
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
        </Box>
      </Box>

      {/* Clean Light Content Body */}
      <CardContent
        sx={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          flex: 1,
          px: { xs: 1.15, sm: 2 },
          pt: { xs: 1, sm: 1.5 },
          pb: { xs: "12px !important", sm: "16px !important" },
        }}
      >
        {/* Name + Age Pill Row */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 0.5,
            mb: { xs: 0.75, sm: 1 },
          }}
        >
          <Typography
            sx={{
              fontWeight: 800,
              fontSize: { xs: "0.86rem", sm: "1.06rem" },
              color: "#0F172A",
              lineHeight: 1.25,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              minWidth: 0,
              flex: 1,
            }}
            title={displayName}
          >
            {displayName}
          </Typography>
          <Box
            sx={{
              flexShrink: 0,
              px: { xs: 0.6, sm: 0.9 },
              py: 0.2,
              borderRadius: "4px",
              backgroundColor: "#EFF6FF",
              border: "1px solid #BFDBFE",
              color: "#1E40AF",
              fontSize: { xs: "0.64rem", sm: "0.74rem" },
              fontWeight: 700,
            }}
          >
            {age ? `${age} yrs` : "N/A"}
          </Box>
        </Box>

        {/* Attribute Tags (Height / Religion / Caste) */}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: { xs: 0.45, sm: 0.65 }, mb: { xs: 0.95, sm: 1.4 } }}>
          {profile?.height && (
            <Chip
              label={profile.height}
              size="small"
              sx={{
                height: { xs: 19, sm: 22 },
                fontSize: { xs: "0.63rem", sm: "0.72rem" },
                fontWeight: 600,
                backgroundColor: "#F1F5F9",
                color: "#334155",
                borderRadius: "4px",
                "& .MuiChip-label": { px: { xs: 0.65, sm: 1 } },
              }}
            />
          )}
          <Chip
            label={profile?.religion || "Hindu"}
            size="small"
            sx={{
              height: { xs: 19, sm: 22 },
              fontSize: { xs: "0.63rem", sm: "0.72rem" },
              fontWeight: 600,
              backgroundColor: "#F1F5F9",
              color: "#475569",
              borderRadius: "4px",
              "& .MuiChip-label": { px: { xs: 0.65, sm: 1 } },
            }}
          />
          {profile?.caste && (
            <Chip
              label={profile.caste}
              size="small"
              sx={{
                height: { xs: 19, sm: 22 },
                maxWidth: { xs: 98, sm: 130 },
                fontSize: { xs: "0.63rem", sm: "0.72rem" },
                fontWeight: 600,
                backgroundColor: "#F8FAFC",
                border: "1px solid #E2E8F0",
                color: "#475569",
                borderRadius: "4px",
                "& .MuiChip-label": { px: { xs: 0.65, sm: 1 } },
              }}
            />
          )}
        </Box>

        {/* Occupation & Location Rows */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: { xs: 0.45, sm: 0.65 },
            p: { xs: 0.8, sm: 1.1 },
            borderRadius: "6px",
            backgroundColor: "#F8FAFC",
            border: "1px solid #E2E8F0",
            mb: { xs: 1, sm: 1.6 },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.65, minWidth: 0 }}>
            <FaBriefcase size={11} color="#1D4ED8" style={{ flexShrink: 0 }} />
            <Typography
              variant="body2"
              sx={{
                color: "#1E293B",
                fontSize: { xs: "0.7rem", sm: "0.82rem" },
                fontWeight: 600,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
              title={profile?.occupation || "Not specified"}
            >
              {profile?.occupation || "Occupation not specified"}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.65, minWidth: 0 }}>
            <FaMapMarkerAlt size={11} color="#64748B" style={{ flexShrink: 0 }} />
            <Typography
              variant="body2"
              sx={{
                color: "#64748B",
                fontSize: { xs: "0.68rem", sm: "0.8rem" },
                fontWeight: 500,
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
        <Box display="flex" justifyContent="center" gap={{ xs: 0.6, sm: 1 }} width="100%" mt="auto" flexWrap="wrap">
          {showResponseButtons && (
            <Box sx={{ display: "flex", gap: { xs: 0.6, sm: 1 }, width: "100%", mb: 0.5 }}>
              <Button
                fullWidth
                variant="outlined"
                sx={{
                  color: "#64748B",
                  borderColor: "#CBD5E1",
                  fontWeight: 600,
                  textTransform: "none",
                  borderRadius: "6px",
                  fontSize: { xs: "0.7rem", sm: "0.83rem" },
                  py: { xs: 0.5, sm: 0.7 },
                  minWidth: 0,
                  flex: 1,
                  "&:hover": {
                    background: "#F1F5F9",
                    borderColor: "#94A3B8",
                    color: "#0F172A",
                  },
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onResponse(profile?.registration_no, false);
                }}
              >
                Pass
              </Button>
              <Button
                fullWidth
                variant="contained"
                sx={{
                  backgroundColor: "#1D4ED8",
                  color: "#fff",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: "6px",
                  fontSize: { xs: "0.7rem", sm: "0.83rem" },
                  py: { xs: 0.5, sm: 0.7 },
                  minWidth: 0,
                  flex: 1,
                  boxShadow: "none",
                  "&:hover": { backgroundColor: "#1E40AF", boxShadow: "none" },
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onResponse(profile?.registration_no, true);
                }}
              >
                Accept
              </Button>
            </Box>
          )}

          <Button
            fullWidth
            variant="contained"
            onClick={(e) => {
              e.stopPropagation();
              onViewMore(profile);
            }}
            sx={{
              backgroundColor: showResponseButtons ? "#F1F5F9" : "#0B192C",
              color: showResponseButtons ? "#0F172A" : "#FFFFFF",
              "&:hover": {
                backgroundColor: showResponseButtons ? "#E2E8F0" : "#1E40AF",
                boxShadow: "none",
              },
              fontWeight: 600,
              borderRadius: "6px",
              py: { xs: 0.65, sm: 0.95 },
              textTransform: "none",
              fontSize: { xs: "0.74rem", sm: "0.86rem" },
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
                borderColor: "rgba(220,38,38,0.35)",
                "&:hover": {
                  background: "rgba(220,38,38,0.06)",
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
              onClick={(e) => {
                e.stopPropagation();
                onCancelRequest(interestId);
              }}
              sx={{
                flex: 1,
                borderRadius: "6px",
                py: 0.85,
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.8rem",
                color: "#64748B",
                borderColor: "#CBD5E1",
                "&:hover": {
                  background: "#F1F5F9",
                  borderColor: "#94A3B8",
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
        color: "#64748B",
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
        color: "#0F172A",
        fontWeight: 700,
        fontSize: "0.8rem",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        width: "100%",
        textAlign: "center",
      }}
      title={value ? String(value) : "N/A"}
    >
      {value || "N/A"}
    </Typography>
  </Box>
);
