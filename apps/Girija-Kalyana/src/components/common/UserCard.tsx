import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Bookmark,
  BookmarkBorder,
  Close as CloseIcon,
  FavoriteRounded,
  HomeOutlined,
  Verified as VerifiedIcon,
  WorkOutline,
} from "@mui/icons-material";
import { isSilverOrPremiumUser } from "../../utils/common";
import { computeCompatibility } from "../../utils/compatibility";
import { canonicalizeEntityDisplay } from "../../utils/entityNormalizer";
import { getImageDisplayState } from "../../utils/imageUrl";
import { SANGAM_TOKENS } from "../../theme/theme";

interface UserCardProps {
  profile?: any;
  viewerProfile?: any;
  connection?: any;
  onViewMore?: (profile?: any) => void;
  onCancelRequest?: (interestId?: any) => void;
  onRemoveConnection?: (interestId?: any) => void;
  onPass?: (profile?: any) => void;
  onExpressInterest?: (profile?: any) => void;
  onToggleShortlist?: (profile?: any) => void;
  isShortlisted?: boolean;
  interestStatus?: "none" | "pending" | "accepted" | string;
  isInterestBusy?: boolean;
  interestId?: any;
  showCancelButton?: boolean;
  onResponse?: (regNo?: any, accepted?: boolean) => void;
  showResponseButtons?: boolean;
  showRemoveButton?: boolean;
}

const UserCard: React.FC<UserCardProps> = ({
  profile,
  viewerProfile,
  connection = null,
  onViewMore = () => {},
  onCancelRequest = () => {},
  onRemoveConnection = () => {},
  onPass,
  onExpressInterest,
  onToggleShortlist,
  isShortlisted = false,
  interestStatus = "none",
  isInterestBusy = false,
  interestId = null,
  showCancelButton = false,
  onResponse = () => {},
  showResponseButtons = false,
  showRemoveButton = false,
}) => {
  const compat = computeCompatibility(viewerProfile, profile);
  const isPremium = isSilverOrPremiumUser(
    profile?.type_of_user || profile?.type_of_use || profile?.user_role
  );

  const fullName =
    profile?.full_name ||
    profile?.fullname ||
    `${profile?.first_name || ""} ${profile?.last_name || ""}`.trim() ||
    "Member";

  const photoUrl = profile?.image || profile?.images?.[0] || "";
  const [imgLoadError, setImgLoadError] = useState(false);

  useEffect(() => {
    setImgLoadError(false);
  }, [photoUrl]);

  const photoState = getImageDisplayState(photoUrl, imgLoadError);
  const nativeCountryShort = canonicalizeEntityDisplay(profile?.country, "country");
  const nativeAddressText =
    [profile?.city, profile?.state, nativeCountryShort].filter(Boolean).join(", ") ||
    "Native address not specified";
  const jobTitleText =
    profile?.occupation && profile.occupation !== "Select Occupation"
      ? profile.occupation
      : "Profession not specified";
  const workCountryShort = canonicalizeEntityDisplay(
    profile?.work_country || profile?.occupation_country,
    "country"
  );
  const workAddressText = [
    profile?.work_city,
    profile?.work_state,
    workCountryShort,
  ]
    .filter(Boolean)
    .join(", ");
  const workDisplayText = workAddressText
    ? `${jobTitleText} • ${workAddressText}`
    : jobTitleText;

  const secondaryPills = [
    compat.heightLabel !== "Height N/A" ? compat.heightLabel : null,
    profile?.mother_tounge || profile?.mother_tongue || null,
    profile?.educational_qualification &&
    profile.educational_qualification !== "Select Qualification"
      ? profile.educational_qualification
      : null,
  ].filter(Boolean) as string[];

  const hasDiscoveryActions = Boolean(onPass || onExpressInterest);
  const isAlreadyConnectedOrSent =
    interestStatus === "accepted" || interestStatus === "pending";

  return (
    <Card
      elevation={0}
      sx={{
        width: "100%",
        height: "100%",
        borderRadius: "16px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        backgroundColor: SANGAM_TOKENS.card,
        border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
        boxShadow: "0 4px 18px rgba(136, 19, 55, 0.05)",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 10px 26px rgba(136, 19, 55, 0.1)",
        },
      }}
    >
      {/* Portrait Container */}
      <Box
        onClick={() => onViewMore(profile)}
        sx={{
          width: "100%",
          height: { xs: 210, sm: 205, md: 196 },
          flexShrink: 0,
          position: "relative",
          backgroundColor: SANGAM_TOKENS.sandSoft,
          overflow: "hidden",
          cursor: "pointer",
        }}
      >
        {photoState === "valid" ? (
          <img
            src={photoUrl}
            alt={fullName}
            loading="lazy"
            onError={() => setImgLoadError(true)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center top",
              display: "block",
            }}
          />
        ) : photoState === "unavailable" ? (
          <img
            src="/image-unavailable.png"
            alt="Photo unavailable"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center",
              display: "block",
            }}
          />
        ) : (
          <Box
            sx={{
              width: "100%",
              height: "100%",
              background: "linear-gradient(145deg, #9F1239 0%, #881337 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              pb: 3,
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "3.1rem",
              fontWeight: 700,
              color: "rgba(212, 175, 55, 0.45)",
            }}
          >
            {fullName.charAt(0).toUpperCase() || "?"}
          </Box>
        )}

        {/* Smooth Atmospheric Bottom Gradient Scrim */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(136, 19, 55, 0.92) 0%, rgba(136, 19, 55, 0.42) 45%, rgba(136, 19, 55, 0) 75%)",
            pointerEvents: "none",
          }}
        />

        {/* Top Badges Row */}
        <Box
          sx={{
            position: "absolute",
            top: 10,
            left: 10,
            right: 10,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 1,
            zIndex: 2,
          }}
        >
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.6 }}>
            <Chip
              label={`${compat.score}% Match`}
              size="small"
              className="ss-tabular"
              sx={{
                height: 24,
                fontWeight: 800,
                fontSize: "0.7rem",
                backgroundColor: "rgba(136, 19, 55, 0.88)",
                color: SANGAM_TOKENS.champagneGold,
                border: "1px solid rgba(212, 175, 55, 0.45)",
                borderRadius: "8px",
              }}
            />
            {compat.isVerified && (
              <Tooltip title="Photo Verified">
                <Chip
                  icon={
                    <VerifiedIcon
                      sx={{ fontSize: "14px !important", color: "#FFFFFF !important" }}
                    />
                  }
                  label="Verified"
                  size="small"
                  sx={{
                    height: 24,
                    fontWeight: 700,
                    fontSize: "0.68rem",
                    backgroundColor: SANGAM_TOKENS.tulsiJade,
                    color: "#FFFFFF",
                    borderRadius: "8px",
                  }}
                />
              </Tooltip>
            )}
            {isPremium && (
              <Chip
                label="Premium"
                size="small"
                sx={{
                  height: 24,
                  fontWeight: 800,
                  fontSize: "0.68rem",
                  backgroundColor: SANGAM_TOKENS.champagneGold,
                  color: SANGAM_TOKENS.inkPrimary,
                  borderRadius: "8px",
                }}
              />
            )}
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            {connection && (
              <Chip
                label={connection?.direction === "sent" ? "Sent" : "Received"}
                size="small"
                sx={{
                  height: 24,
                  fontWeight: 700,
                  fontSize: "0.68rem",
                  backgroundColor:
                    connection?.direction === "sent"
                      ? "rgba(255,255,255,0.92)"
                      : SANGAM_TOKENS.champagneGold,
                  color: SANGAM_TOKENS.inkPrimary,
                  borderRadius: "8px",
                }}
              />
            )}
            {onToggleShortlist && (
              <IconButton
                size="small"
                aria-label={isShortlisted ? "Remove from shortlist" : "Shortlist profile"}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleShortlist(profile);
                }}
                sx={{
                  width: 34,
                  height: 34,
                  backgroundColor: "rgba(136, 19, 55, 0.72)",
                  color: isShortlisted ? SANGAM_TOKENS.champagneGold : "#FFFFFF",
                  "&:hover": {
                    backgroundColor: "rgba(136, 19, 55, 0.92)",
                  },
                }}
              >
                {isShortlisted ? (
                  <Bookmark fontSize="small" />
                ) : (
                  <BookmarkBorder fontSize="small" />
                )}
              </IconButton>
            )}
          </Box>
        </Box>

        {/* Bottom Identity Overlay */}
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            p: { xs: 1.35, sm: 1.4 },
            zIndex: 2,
          }}
        >
          <Typography
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              fontSize: "1.08rem",
              color: "#FFFFFF",
              lineHeight: 1.2,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {fullName}
            {compat.age ? `, ${compat.age}` : ""}
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, mt: 0.3, flexWrap: "wrap" }}>
            <Typography
              sx={{
                fontSize: "0.73rem",
                color: SANGAM_TOKENS.champagneGold,
                fontWeight: 700,
              }}
            >
              {profile?.religion || "Hindu"}
              {profile?.caste ? ` • ${profile.caste}` : ""}
            </Typography>
            {compat.isRecentlyActive && (
              <Typography
                sx={{
                  fontSize: "0.66rem",
                  color: "#A7F3D0",
                  fontWeight: 700,
                }}
              >
                • Active recently
              </Typography>
            )}
          </Box>
        </Box>
      </Box>

      {/* Body Details */}
      <CardContent
        sx={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          flex: 1,
          p: { xs: 1.35, sm: 1.45 },
          pb: "12px !important",
          gap: 0.9,
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, minWidth: 0 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.85, minWidth: 0 }}>
            <WorkOutline sx={{ fontSize: 15, color: SANGAM_TOKENS.inkMuted, flexShrink: 0 }} />
            <Typography
              variant="body2"
              title={workDisplayText}
              sx={{
                color: SANGAM_TOKENS.inkPrimary,
                fontSize: "0.82rem",
                fontWeight: 600,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                minWidth: 0,
              }}
            >
              {workDisplayText}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.85, minWidth: 0 }}>
            <HomeOutlined sx={{ fontSize: 15, color: SANGAM_TOKENS.inkMuted, flexShrink: 0 }} />
            <Typography
              variant="body2"
              title={nativeAddressText}
              sx={{
                color: SANGAM_TOKENS.inkMuted,
                fontSize: "0.78rem",
                fontWeight: 500,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                minWidth: 0,
              }}
            >
              {nativeAddressText}
            </Typography>
          </Box>
        </Box>

        {/* Non-redundant Attribute Micro-Chips */}
        {secondaryPills.length > 0 && (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
            {secondaryPills.slice(0, 3).map((pill) => (
              <Chip
                key={pill}
                label={pill}
                size="small"
                sx={{
                  height: 22,
                  maxWidth: "100%",
                  backgroundColor: SANGAM_TOKENS.parchment,
                  border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                  color: SANGAM_TOKENS.inkPrimary,
                  fontSize: "0.7rem",
                  fontWeight: 600,
                  borderRadius: "7px",
                  "& .MuiChip-label": {
                    px: 0.85,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  },
                }}
              />
            ))}
          </Box>
        )}

        {/* Action Footer */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 0.85,
            mt: "auto",
            pt: 0.25,
            width: "100%",
          }}
        >
          {showResponseButtons && (
            <Box sx={{ display: "flex", gap: 1, width: "100%" }}>
              <Button
                fullWidth
                variant="outlined"
                onClick={(e) => {
                  e.stopPropagation();
                  onResponse(profile?.registration_no, false);
                }}
                sx={{
                  color: SANGAM_TOKENS.passStone,
                  borderColor: SANGAM_TOKENS.sandBorder,
                  fontWeight: 600,
                  borderRadius: "10px",
                  fontSize: "0.84rem",
                  minHeight: 40,
                  "&:hover": {
                    backgroundColor: SANGAM_TOKENS.parchment,
                    borderColor: SANGAM_TOKENS.inkMuted,
                    color: SANGAM_TOKENS.inkPrimary,
                  },
                }}
              >
                Decline
              </Button>
              <Button
                fullWidth
                variant="contained"
                onClick={(e) => {
                  e.stopPropagation();
                  onResponse(profile?.registration_no, true);
                }}
                sx={{
                  backgroundColor: SANGAM_TOKENS.sindoorRose,
                  color: "#FFFFFF",
                  fontWeight: 700,
                  borderRadius: "10px",
                  fontSize: "0.84rem",
                  minHeight: 40,
                  "&:hover": {
                    backgroundColor: SANGAM_TOKENS.sindoorHover,
                  },
                }}
              >
                Accept
              </Button>
            </Box>
          )}

          {hasDiscoveryActions ? (
            <Box sx={{ display: "flex", gap: 1, width: "100%" }}>
              {onPass && (
                <IconButton
                  aria-label="Pass profile"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPass(profile);
                  }}
                  sx={{
                    width: { xs: 44, md: 38 },
                    height: { xs: 44, md: 38 },
                    borderRadius: "10px",
                    border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                    color: SANGAM_TOKENS.passStone,
                    flexShrink: 0,
                    "&:hover": {
                      backgroundColor: SANGAM_TOKENS.parchment,
                      color: SANGAM_TOKENS.inkPrimary,
                    },
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              )}

              <Button
                variant="outlined"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewMore(profile);
                }}
                sx={{
                  flex: 1,
                  minHeight: { xs: 44, md: 38 },
                  borderRadius: "10px",
                  borderColor: SANGAM_TOKENS.sandBorder,
                  color: SANGAM_TOKENS.midnightInk,
                  fontWeight: 600,
                  fontSize: "0.82rem",
                  "&:hover": {
                    borderColor: SANGAM_TOKENS.midnightInk,
                    backgroundColor: SANGAM_TOKENS.parchment,
                  },
                }}
              >
                Bio-Data
              </Button>

              {onExpressInterest && (
                <Button
                  variant="contained"
                  disabled={isInterestBusy || isAlreadyConnectedOrSent}
                  startIcon={<FavoriteRounded sx={{ fontSize: "15px !important" }} />}
                  onClick={(e) => {
                    e.stopPropagation();
                    onExpressInterest(profile);
                  }}
                  sx={{
                    flex: 1.2,
                    minHeight: { xs: 44, md: 38 },
                    borderRadius: "10px",
                    backgroundColor:
                      interestStatus === "accepted"
                        ? SANGAM_TOKENS.tulsiJade
                        : SANGAM_TOKENS.sindoorRose,
                    color: "#FFFFFF",
                    fontWeight: 700,
                    fontSize: "0.82rem",
                    "&:hover": {
                      backgroundColor:
                        interestStatus === "accepted"
                          ? "#116647"
                          : SANGAM_TOKENS.sindoorHover,
                    },
                  }}
                >
                  {interestStatus === "accepted"
                    ? "Matched"
                    : interestStatus === "pending"
                    ? "Sent"
                    : "Interest"}
                </Button>
              )}
            </Box>
          ) : (
            <Button
              fullWidth
              variant="contained"
              onClick={(e) => {
                e.stopPropagation();
                onViewMore(profile);
              }}
              sx={{
                backgroundColor: showResponseButtons
                  ? SANGAM_TOKENS.parchment
                  : SANGAM_TOKENS.midnightInk,
                color: showResponseButtons ? SANGAM_TOKENS.midnightInk : "#FFFFFF",
                border: showResponseButtons
                  ? `1px solid ${SANGAM_TOKENS.sandBorder}`
                  : "none",
                "&:hover": {
                  backgroundColor: showResponseButtons
                    ? SANGAM_TOKENS.sandSoft
                    : SANGAM_TOKENS.midnightLight,
                },
                fontWeight: 600,
                borderRadius: "10px",
                minHeight: 42,
                fontSize: "0.88rem",
              }}
            >
              View Bio-Data
            </Button>
          )}

          {showRemoveButton && (
            <Button
              fullWidth
              variant="outlined"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveConnection(interestId);
              }}
              sx={{
                borderRadius: "10px",
                minHeight: 38,
                fontWeight: 600,
                fontSize: "0.82rem",
                color: SANGAM_TOKENS.sindoorRose,
                borderColor: "rgba(180, 35, 60, 0.35)",
                "&:hover": {
                  backgroundColor: SANGAM_TOKENS.sindoorTint,
                  borderColor: SANGAM_TOKENS.sindoorRose,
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
                borderRadius: "10px",
                minHeight: 38,
                fontWeight: 600,
                fontSize: "0.82rem",
                color: SANGAM_TOKENS.inkMuted,
                borderColor: SANGAM_TOKENS.sandBorder,
                "&:hover": {
                  backgroundColor: SANGAM_TOKENS.parchment,
                  borderColor: SANGAM_TOKENS.inkMuted,
                },
              }}
            >
              Withdraw Request
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default UserCard;

export const ProfileInfo = ({ label, value }: { label: string; value: any }) => (
  <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", px: 0.5, flex: 1, minWidth: 0 }}>
    <Typography
      variant="caption"
      sx={{
        fontWeight: 700,
        color: SANGAM_TOKENS.inkMuted,
        fontSize: "0.68rem",
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        width: "100%",
        textAlign: "center",
      }}
    >
      {label}
    </Typography>
    <Typography
      variant="body2"
      sx={{
        color: SANGAM_TOKENS.inkPrimary,
        fontWeight: 600,
        fontSize: "0.84rem",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        width: "100%",
        textAlign: "center",
      }}
      title={String(value || "")}
    >
      {value}
    </Typography>
  </Box>
);
