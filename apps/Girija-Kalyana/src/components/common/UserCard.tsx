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
import { FaBriefcase, FaMapMarkerAlt, FaArrowRight, FaGraduationCap } from "react-icons/fa";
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
      className="gk-ornate-card"
      sx={{
        width: "100%",
        height: "100%",
        borderRadius: "18px",
        border: "1px solid rgba(196, 154, 85, 0.36)",
        boxShadow: "0 4px 18px rgba(41, 35, 35, 0.05)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        position: "relative",
        backgroundColor: "#FFFFFF",
      }}
    >
      {/* Top Burgundy Banner Accent */}
      <Box
        sx={{
          width: "100%",
          height: 70,
          background: "linear-gradient(135deg, #542030 0%, #722F43 60%, #8C4055 100%)",
          borderBottom: "2px solid #C49A55",
          position: "relative",
          flexShrink: 0,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          px: 1.5,
          pt: 1.25,
        }}
      >
        {profile?.registration_no ? (
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              backgroundColor: "rgba(41, 35, 35, 0.85)",
              border: "1px solid #C49A55",
              color: "#D6B77B",
              fontWeight: 700,
              fontSize: "0.68rem",
              borderRadius: "9999px",
              px: 1.1,
              py: 0.25,
              letterSpacing: "0.04em",
              fontFamily: "monospace",
              zIndex: 2,
            }}
          >
            ID: {profile.registration_no}
          </Box>
        ) : (
          <Box />
        )}

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, zIndex: 2 }}>
          {isPremium && (
            <Chip
              label="★ PREMIUM"
              size="small"
              sx={{
                fontWeight: 700,
                fontSize: "0.62rem",
                letterSpacing: "0.05em",
                backgroundColor: "#C49A55",
                color: "#292323",
                height: 22,
                borderRadius: "9999px",
              }}
            />
          )}

          {connection && (
            <Box
              sx={{
                backgroundColor: connection?.direction === "sent" ? "#0369A1" : "#15803D",
                color: "#FFFFFF",
                borderRadius: "50%",
                width: 22,
                height: 22,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "12px",
                fontWeight: "bold",
                border: "1.5px solid #FAF6F0",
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

      {/* Circular Avatar with Champagne Gold Ring */}
      <Box sx={{ position: "relative", mt: "-24px", mb: 1.25, zIndex: 2 }}>
        <Box
          sx={{
            width: 78,
            height: 78,
            borderRadius: "50%",
            border: "3px solid #FFFFFF",
            boxShadow: "0 0 0 2px #C49A55, 0 6px 18px rgba(84, 32, 48, 0.16)",
            backgroundColor: "#FAF6F0",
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
              backgroundColor: "#722F43",
              color: "#FAF6F0",
              fontFamily: "'Playfair Display', Georgia, serif",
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
        <Typography
          sx={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontWeight: 700,
            fontSize: "1.08rem",
            color: "#292323",
            mb: 0.6,
            lineHeight: 1.3,
            maxWidth: "100%",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {displayName}
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 1.25, flexWrap: "wrap", justifyContent: "center" }}>
          <Chip
            label={`${age || "N/A"} yrs`}
            size="small"
            sx={{
              height: 22,
              fontSize: "0.75rem",
              fontWeight: 700,
              backgroundColor: "rgba(114, 47, 67, 0.08)",
              color: "#722F43",
              borderRadius: "9999px",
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
                backgroundColor: "#FAF6F0",
                color: "#77716E",
                border: "1px solid #E8D8D0",
                borderRadius: "9999px",
              }}
            />
          )}
        </Box>

        {profile?.educational_qualification && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.75,
              mb: 0.5,
              maxWidth: "100%",
            }}
          >
            <FaGraduationCap size={13} color="#C49A55" style={{ flexShrink: 0 }} />
            <Typography
              variant="body2"
              sx={{
                color: "#292323",
                fontSize: "0.81rem",
                fontWeight: 500,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {profile.educational_qualification}
            </Typography>
          </Box>
        )}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 0.75,
            mb: 0.5,
            maxWidth: "100%",
          }}
        >
          <FaBriefcase size={12} color="#722F43" style={{ flexShrink: 0 }} />
          <Typography
            variant="body2"
            sx={{
              color: "#77716E",
              fontSize: "0.82rem",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {profile?.occupation || "Not specified"}
          </Typography>
        </Box>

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
          <FaMapMarkerAlt size={12} color="#722F43" style={{ flexShrink: 0 }} />
          <Typography
            variant="body2"
            sx={{
              color: "#77716E",
              fontSize: "0.82rem",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {locationString}
          </Typography>
        </Box>

        <Box
          sx={{
            width: "100%",
            display: "flex",
            justifyContent: "space-around",
            alignItems: "center",
            backgroundColor: "#FAF6F0",
            borderRadius: "12px",
            border: "1px solid #E8D8D0",
            py: 0.9,
            px: 0.5,
            mb: 1.8,
          }}
        >
          <ProfileInfo label="Height" value={profile?.height || "N/A"} />
          <Divider orientation="vertical" flexItem sx={{ borderColor: "#E8D8D0" }} />
          <ProfileInfo label="Religion" value={profile?.religion || "N/A"} />
          <Divider orientation="vertical" flexItem sx={{ borderColor: "#E8D8D0" }} />
          <ProfileInfo label="Caste" value={profile?.caste || "N/A"} />
        </Box>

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
                  color: "#B91C1C",
                  borderColor: "rgba(185, 28, 28, 0.45)",
                  fontWeight: 600,
                  borderRadius: "9999px",
                  minHeight: 44,
                  fontSize: "0.82rem",
                  flex: 1,
                  "&:hover": {
                    backgroundColor: "rgba(185, 28, 28, 0.06)",
                    borderColor: "#B91C1C",
                    boxShadow: "none",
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
                  backgroundColor: "#C49A55",
                  color: "#292323",
                  fontWeight: 700,
                  borderRadius: "9999px",
                  minHeight: 44,
                  fontSize: "0.82rem",
                  flex: 1,
                  "&:hover": { backgroundColor: "#D6B77B" },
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
            endIcon={<FaArrowRight style={{ fontSize: "11px" }} />}
            sx={{
              backgroundColor: "#722F43",
              "&:hover": { backgroundColor: "#542030" },
              color: "#FFFFFF",
              borderRadius: "9999px",
              minHeight: 44,
              fontWeight: 700,
              fontSize: { xs: "0.84rem", sm: "0.88rem" },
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
                borderRadius: "9999px",
                minHeight: 44,
                fontWeight: 600,
                fontSize: "0.8rem",
                color: "#B91C1C",
                borderColor: "rgba(185, 28, 28, 0.45)",
                "&:hover": {
                  backgroundColor: "rgba(185, 28, 28, 0.06)",
                  borderColor: "#B91C1C",
                  boxShadow: "none",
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
                borderRadius: "9999px",
                minHeight: 44,
                fontWeight: 600,
                fontSize: "0.8rem",
                color: "#77716E",
                borderColor: "#E8D8D0",
                "&:hover": {
                  backgroundColor: "#FAF6F0",
                  borderColor: "#722F43",
                  color: "#722F43",
                  boxShadow: "none",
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
        color: "#722F43",
        fontSize: "0.66rem",
        letterSpacing: "0.04em",
        textTransform: "uppercase",
      }}
    >
      {label}
    </Typography>
    <Typography
      variant="body2"
      sx={{
        color: "#292323",
        fontWeight: 600,
        fontSize: "0.82rem",
        maxWidth: 74,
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
