import React from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Typography,
} from "@mui/material";
import { FaBriefcase, FaMapMarkerAlt, FaArrowRight } from "react-icons/fa";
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
  const age = calculateAge(profile?.date_of_birth) ?? profile?.age;
  const isPremium = isSilverOrPremiumUser(profile?.type_of_user || profile?.type_of_use);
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

  return (
    <Card
      sx={{
        width: "100%",
        maxWidth: { xs: 340, sm: "100%" },
        height: "100%",
        borderRadius: "16px",
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.05)",
        border: "1px solid #E2E8F0",
        overflow: "hidden",
        transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 10px 24px rgba(128, 0, 0, 0.12)",
          borderColor: "rgba(212, 175, 55, 0.4)",
        },
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        position: "relative",
        background: "#ffffff",
      }}
    >
      {/* Top Banner Accent */}
      <Box
        sx={{
          width: "100%",
          height: 68,
          background: "linear-gradient(135deg, #800000 0%, #991B1B 60%, #B91C1C 100%)",
          position: "relative",
          flexShrink: 0,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          px: 1.25,
          pt: 1,
        }}
      >
        {/* High-Contrast ID Pill on Left — Sits safely in top band */}
        {profile?.registration_no ? (
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              backgroundColor: "#0F172A",
              border: "1.5px solid #F59E0B",
              color: "#FDE047",
              fontWeight: 900,
              fontSize: "0.68rem",
              borderRadius: "6px",
              px: 0.9,
              py: 0.25,
              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.35)",
              letterSpacing: "0.4px",
              fontFamily: "monospace",
              zIndex: 2,
            }}
          >
            ID: {profile.registration_no}
          </Box>
        ) : (
          <Box />
        )}

        {/* Premium / Connection Badge on Right */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, zIndex: 2 }}>
          {isPremium && (
            <Chip
              label="★ PREMIUM"
              size="small"
              sx={{
                fontWeight: 700,
                fontSize: "0.62rem",
                letterSpacing: "0.5px",
                background: "linear-gradient(135deg, #D4AF37 0%, #B45309 100%)",
                color: "#ffffff",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                height: 20,
                borderRadius: "10px",
                boxShadow: "0 2px 6px rgba(180, 83, 9, 0.35)",
              }}
            />
          )}

          {connection && (
            <Box
              sx={{
                backgroundColor:
                  connection?.direction === "sent" ? "#1976d2" : "#2e7d32",
                color: "white",
                borderRadius: "50%",
                width: 22,
                height: 22,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "12px",
                fontWeight: "bold",
                border: "1.5px solid white",
                boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
              }}
              title={
                connection?.direction === "sent"
                  ? "You sent this request"
                  : "You accepted this request"
              }
            >
              {connection?.direction === "sent" ? "↑" : "↓"}
            </Box>
          )}
        </Box>
      </Box>

      {/* Avatar Floated Over Banner with Luxury Gold Ring — Guaranteed ZERO ID Overlap */}
      <Box
        sx={{
          position: "relative",
          mt: "-18px",
          mb: 1.25,
          zIndex: 1,
        }}
      >
        <Box
          sx={{
            width: 74,
            height: 74,
            borderRadius: "50%",
            border: "3.5px solid #ffffff",
            boxShadow: "0 0 0 2px #D4AF37, 0 6px 18px rgba(0, 0, 0, 0.15)",
            backgroundColor: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <Avatar
            src={profile?.image}
            alt={displayName}
            sx={{
              width: "100%",
              height: "100%",
              backgroundColor: "#800000",
              color: "#ffffff",
              fontSize: "1.75rem",
              fontWeight: 700,
            }}
          >
            {userInitial}
          </Avatar>
        </Box>
      </Box>

      <CardContent
        sx={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          px: { xs: 2, sm: 2.25 },
          pt: 0,
          pb: "18px !important",
          textAlign: "center",
          flexGrow: 1,
        }}
      >
        {/* Name */}
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: "1.02rem",
            color: "#0F172A",
            mb: 0.5,
            lineHeight: 1.3,
            maxWidth: "100%",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {displayName}
        </Typography>

        {/* Age & Community Pill */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 1.25 }}>
          <Chip
            label={`${age || "N/A"} yrs`}
            size="small"
            sx={{
              height: 22,
              fontSize: "0.76rem",
              fontWeight: 700,
              backgroundColor: "rgba(128, 0, 0, 0.08)",
              color: "#800000",
              border: "1px solid rgba(128, 0, 0, 0.14)",
              borderRadius: "12px",
            }}
          />
          {profile?.religion && (
            <Chip
              label={profile.religion}
              size="small"
              sx={{
                height: 22,
                fontSize: "0.74rem",
                fontWeight: 600,
                backgroundColor: "#F1F5F9",
                color: "#475569",
                borderRadius: "12px",
              }}
            />
          )}
        </Box>

        {/* Occupation */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 0.75,
            mb: 0.6,
            maxWidth: "100%",
          }}
        >
          <FaBriefcase size={12} color="#800000" style={{ flexShrink: 0 }} />
          <Typography
            variant="body2"
            sx={{
              color: "#475569",
              fontSize: "0.82rem",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {profile?.occupation || "Not specified"}
          </Typography>
        </Box>

        {/* Location */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 0.75,
            mb: 1.5,
            maxWidth: "100%",
          }}
        >
          <FaMapMarkerAlt size={12} color="#800000" style={{ flexShrink: 0 }} />
          <Typography
            variant="body2"
            sx={{
              color: "#475569",
              fontSize: "0.82rem",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {locationString}
          </Typography>
        </Box>

        {/* 3-Column Stats Row */}
        <Box
          sx={{
            width: "100%",
            display: "flex",
            justifyContent: "space-around",
            alignItems: "center",
            background: "linear-gradient(180deg, #F8FAFC 0%, #F1F5F9 100%)",
            borderRadius: "10px",
            border: "1px solid #E2E8F0",
            py: 0.9,
            px: 0.5,
            mb: 1.8,
          }}
        >
          <ProfileInfo label="Height" value={profile?.height || "N/A"} />
          <Divider orientation="vertical" flexItem sx={{ borderColor: "#CBD5E1" }} />
          <ProfileInfo label="Religion" value={profile?.religion || "N/A"} />
          <Divider orientation="vertical" flexItem sx={{ borderColor: "#CBD5E1" }} />
          <ProfileInfo label="Caste" value={profile?.caste || "N/A"} />
        </Box>

        {/* Action Buttons */}
        <Box
          display="flex"
          justifyContent="center"
          gap={1}
          width="100%"
          mt="auto"
          flexWrap="wrap"
        >
          {showResponseButtons && (
            <Box sx={{ display: "flex", gap: 1, width: "100%", mb: 0.75 }}>
              <Button
                fullWidth
                variant="outlined"
                sx={{
                  color: "#d32f2f",
                  borderColor: "rgba(211,47,47,0.4)",
                  fontWeight: 600,
                  textTransform: "none",
                  borderRadius: "10px",
                  fontSize: "0.82rem",
                  flex: 1,
                  "&:hover": {
                    background: "rgba(211,47,47,0.06)",
                    borderColor: "#d32f2f",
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
                  background: "linear-gradient(135deg, #800000, #D4AF37)",
                  color: "#fff",
                  fontWeight: 600,
                  textTransform: "none",
                  borderRadius: "10px",
                  fontSize: "0.82rem",
                  flex: 1,
                  boxShadow: "0 2px 10px rgba(128, 0, 0, 0.3)",
                  "&:hover": {
                    background: "linear-gradient(135deg, #660000, #b45309)",
                    boxShadow: "0 4px 14px rgba(128, 0, 0, 0.4)",
                  },
                }}
                onClick={() => onResponse(profile?.registration_no, true)}
              >
                Accept
              </Button>
            </Box>
          )}

          {/* View Profile */}
          <Button
            fullWidth
            variant="contained"
            onClick={() => onViewMore(profile)}
            endIcon={<FaArrowRight style={{ fontSize: "11px" }} />}
            sx={{
              background: "linear-gradient(135deg, #800000 0%, #991B1B 100%)",
              "&:hover": {
                background: "linear-gradient(135deg, #660000 0%, #800000 100%)",
                boxShadow: "0 6px 18px rgba(128, 0, 0, 0.35)",
              },
              color: "#ffffff",
              borderRadius: "10px",
              py: 1,
              textTransform: "none",
              fontWeight: 700,
              fontSize: { xs: "0.84rem", sm: "0.88rem" },
              letterSpacing: "0.2px",
              boxShadow: "0 3px 10px rgba(128, 0, 0, 0.22)",
              transition: "all 0.2s ease",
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
                borderRadius: "10px",
                py: 0.9,
                textTransform: "none",
                fontWeight: 600,
                fontSize: { xs: "0.78rem", sm: "0.82rem" },
                color: "#d32f2f",
                borderColor: "rgba(211,47,47,0.4)",
                "&:hover": {
                  background: "rgba(211,47,47,0.06)",
                  borderColor: "#d32f2f",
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
                borderRadius: "10px",
                py: 0.9,
                textTransform: "none",
                fontWeight: 600,
                fontSize: { xs: "0.78rem", sm: "0.82rem" },
                color: "#64748B",
                borderColor: "#CBD5E1",
                "&:hover": {
                  background: "rgba(0,0,0,0.04)",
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
  <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", px: 0.5, minWidth: 55 }}>
    <Typography
      variant="caption"
      sx={{
        fontWeight: 700,
        color: "#800000",
        fontSize: "0.68rem",
        letterSpacing: "0.4px",
        textTransform: "uppercase",
      }}
    >
      {label}
    </Typography>
    <Typography
      variant="body2"
      sx={{
        color: "#1E293B",
        fontWeight: 600,
        fontSize: "0.82rem",
        maxWidth: 70,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        textAlign: "center",
      }}
    >
      {value}
    </Typography>
  </Box>
);
