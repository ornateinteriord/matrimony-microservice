import React, { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  Divider,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Close as CloseIcon,
  Edit as EditIcon,
  FamilyRestroom as FamilyIcon,
  Favorite as FavoriteIcon,
  LocationOn as LocationIcon,
  NavigateBefore as NavigateBeforeIcon,
  NavigateNext as NavigateNextIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  PhotoLibrary as PhotoLibraryIcon,
  Psychology as AstroIcon,
  Restaurant as DietIcon,
  School as SchoolIcon,
  Verified as VerifiedIcon,
} from "@mui/icons-material";
import { calculateAge } from "../../../utils/common";
import { resolveMembershipStatus } from "../../../utils/membership";
import ProfileCompletionCard from "../../common/ProfileCompletionCard";
import { SANGAM_TOKENS } from "../../../theme/theme";

interface ProfileViewProps {
  userProfile: any;
  isOwner?: boolean;
  onEdit?: () => void;
  onEditTab?: (tabIndex: number) => void;
  onSendInterest?: () => void;
  interestStatus?: string;
  isInterestLoading?: boolean;
}

const DetailRow: React.FC<{
  label: string;
  value?: string | number | null;
  icon?: React.ReactNode;
}> = ({ label, value, icon }) => {
  const displayValue =
    value && String(value).trim() !== "" ? String(value) : "Not Specified";
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "flex-start",
        py: 1,
        borderBottom: `1px solid ${SANGAM_TOKENS.parchment}`,
      }}
    >
      {icon && (
        <Box sx={{ color: SANGAM_TOKENS.inkMuted, mr: 1.5, mt: 0.3, display: "flex", alignItems: "center" }}>
          {icon}
        </Box>
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="caption"
          sx={{
            color: SANGAM_TOKENS.inkMuted,
            fontWeight: 600,
            display: "block",
            textTransform: "uppercase",
            fontSize: "0.7rem",
            letterSpacing: "0.05em",
          }}
        >
          {label}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: SANGAM_TOKENS.inkPrimary,
            fontWeight: 600,
            fontSize: "0.9rem",
            mt: 0.2,
            wordBreak: "break-word",
          }}
        >
          {displayValue}
        </Typography>
      </Box>
    </Box>
  );
};

const SectionCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, icon, children }) => (
  <Paper
    elevation={0}
    sx={{
      p: { xs: 2, sm: 2.5 },
      mb: 2.5,
      borderRadius: "16px",
      border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
      backgroundColor: SANGAM_TOKENS.card,
      width: "100%",
      boxSizing: "border-box",
    }}
  >
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        mb: 2,
        pb: 1,
        borderBottom: `2px solid ${SANGAM_TOKENS.parchment}`,
      }}
    >
      <Box sx={{ color: SANGAM_TOKENS.sindoorRose, mr: 1.25, display: "flex", alignItems: "center" }}>
        {icon}
      </Box>
      <Typography
        variant="h6"
        sx={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "1.08rem",
          fontWeight: 700,
          color: SANGAM_TOKENS.inkPrimary,
        }}
      >
        {title}
      </Typography>
    </Box>
    {children}
  </Paper>
);

export const ProfileView: React.FC<ProfileViewProps> = ({
  userProfile,
  isOwner = true,
  onEdit,
  onEditTab,
  onSendInterest,
  interestStatus = "none",
  isInterestLoading = false,
}) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  if (!userProfile) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 4,
          textAlign: "center",
          borderRadius: "16px",
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
        }}
      >
        <Typography variant="body1" sx={{ color: SANGAM_TOKENS.inkMuted }}>
          Profile information not available.
        </Typography>
      </Paper>
    );
  }

  const allPhotos: string[] =
    Array.isArray(userProfile.images) && userProfile.images.length > 0
      ? userProfile.images
      : userProfile.image
      ? [userProfile.image]
      : [];

  const handleOpenLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev > 0 ? prev - 1 : allPhotos.length - 1));
  };

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev < allPhotos.length - 1 ? prev + 1 : 0));
  };

  const membership = resolveMembershipStatus(userProfile);
  const fullName =
    userProfile.full_name ||
    userProfile.fullname ||
    `${userProfile.first_name || ""} ${userProfile.last_name || ""}`.trim() ||
    "Matrimony Member";
  const regNo = userProfile.registration_no || userProfile.ref_no || "N/A";
  const location =
    [userProfile.city, userProfile.state, userProfile.country].filter(Boolean).join(", ") ||
    "Location Not Specified";

  return (
    <Box sx={{ maxWidth: 1200, width: "100%", mx: "auto", pb: 4 }}>
      {isOwner && (
        <Box sx={{ mb: 2.5 }}>
          <ProfileCompletionCard
            userProfile={userProfile}
            variant="card"
            onEditTab={onEditTab}
          />
        </Box>
      )}

      {/* Hero Header Card */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: "18px",
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          backgroundColor: SANGAM_TOKENS.card,
          overflow: "hidden",
          mb: 3,
        }}
      >
        <Box
          sx={{
            height: 88,
            background: "linear-gradient(135deg, #881337 0%, #9F1239 100%)",
            borderBottom: `3px solid ${SANGAM_TOKENS.champagneGold}`,
          }}
        />

        <Box sx={{ px: { xs: 2, md: 4 }, pb: 3, pt: 0, position: "relative" }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: { xs: "center", sm: "flex-end" },
              mt: -6,
              mb: 2,
              gap: { xs: 1.75, sm: 3 },
            }}
          >
            <Box
              sx={{ position: "relative", cursor: allPhotos.length > 0 ? "pointer" : "default" }}
              onClick={() => allPhotos.length > 0 && handleOpenLightbox(0)}
              title={allPhotos.length > 0 ? "Click to view photo gallery" : ""}
            >
              <Avatar
                src={userProfile.image}
                alt={fullName}
                sx={{
                  width: { xs: 108, sm: 126 },
                  height: { xs: 108, sm: 126 },
                  border: "4px solid #ffffff",
                  boxShadow: "0 6px 18px rgba(136, 19, 55, 0.16)",
                  backgroundColor: SANGAM_TOKENS.sandSoft,
                  fontSize: "2.8rem",
                  color: SANGAM_TOKENS.midnightInk,
                  fontFamily: "'Playfair Display', Georgia, serif",
                }}
              >
                {fullName.charAt(0)}
              </Avatar>
              {userProfile.image_verification === "active" && (
                <Tooltip title="Photo Verified">
                  <VerifiedIcon
                    sx={{
                      position: "absolute",
                      bottom: 6,
                      right: 6,
                      color: SANGAM_TOKENS.tulsiJade,
                      backgroundColor: "#ffffff",
                      borderRadius: "14px",
                      fontSize: 24,
                    }}
                  />
                </Tooltip>
              )}
            </Box>

            <Box sx={{ flex: 1, textAlign: { xs: "center", sm: "left" }, minWidth: 0 }}>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 1,
                  justifyContent: { xs: "center", sm: "flex-start" },
                }}
              >
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontWeight: 700,
                    color: SANGAM_TOKENS.inkPrimary,
                  }}
                >
                  {fullName}
                </Typography>
                <Chip
                  label={`ID: ${regNo}`}
                  size="small"
                  className="ss-tabular"
                  sx={{
                    backgroundColor: SANGAM_TOKENS.parchment,
                    border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                    color: SANGAM_TOKENS.inkMuted,
                    fontWeight: 700,
                    fontSize: "0.74rem",
                  }}
                />
                <Chip
                  label={membership.displayTierLabel}
                  size="small"
                  sx={{
                    backgroundColor: membership.isPaidActive
                      ? SANGAM_TOKENS.champagneSoft
                      : SANGAM_TOKENS.parchment,
                    color: membership.isPaidActive
                      ? SANGAM_TOKENS.champagneText
                      : SANGAM_TOKENS.inkMuted,
                    fontWeight: 700,
                    fontSize: "0.74rem",
                  }}
                />
              </Box>

              <Typography
                variant="body2"
                sx={{
                  color: SANGAM_TOKENS.inkMuted,
                  mt: 0.6,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: { xs: "center", sm: "flex-start" },
                  gap: 0.5,
                }}
              >
                <LocationIcon sx={{ fontSize: 16 }} /> {location}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", gap: 1.5 }}>
              {isOwner ? (
                <Button
                  variant="contained"
                  startIcon={<EditIcon />}
                  onClick={onEdit}
                  sx={{
                    backgroundColor: SANGAM_TOKENS.midnightInk,
                    "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
                    fontWeight: 600,
                    px: 3,
                    borderRadius: "10px",
                  }}
                >
                  Edit Bio-Data
                </Button>
              ) : (
                onSendInterest && (
                  <Button
                    variant="contained"
                    startIcon={<FavoriteIcon />}
                    onClick={onSendInterest}
                    disabled={
                      isInterestLoading ||
                      interestStatus === "pending" ||
                      interestStatus === "accepted"
                    }
                    sx={{
                      display: { xs: "none", md: "inline-flex" },
                      backgroundColor:
                        interestStatus === "accepted"
                          ? SANGAM_TOKENS.tulsiJade
                          : SANGAM_TOKENS.sindoorRose,
                      "&:hover": { backgroundColor: SANGAM_TOKENS.sindoorHover },
                      fontWeight: 700,
                      px: 3,
                      borderRadius: "10px",
                    }}
                  >
                    {interestStatus === "accepted"
                      ? "Connected"
                      : interestStatus === "pending"
                      ? "Interest Sent"
                      : "Express Interest"}
                  </Button>
                )
              )}
            </Box>
          </Box>

          <Divider sx={{ my: 2, borderColor: SANGAM_TOKENS.sandBorder }} />

          {/* Quick Key Attributes Grid */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, 1fr)",
                sm: "repeat(3, 1fr)",
                md: "repeat(6, 1fr)",
              },
              gap: 2,
              width: "100%",
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" sx={{ color: SANGAM_TOKENS.inkMuted }}>
                Age / Height
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, wordBreak: "break-word" }}>
                {(calculateAge(userProfile.date_of_birth) ?? userProfile.age)
                  ? `${calculateAge(userProfile.date_of_birth) ?? userProfile.age} yrs`
                  : "—"}{" "}
                {userProfile.height ? `• ${userProfile.height}` : ""}
              </Typography>
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" sx={{ color: SANGAM_TOKENS.inkMuted }}>
                Religion / Caste
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, wordBreak: "break-word" }}>
                {userProfile.religion || "Hindu"}{" "}
                {userProfile.caste ? `• ${userProfile.caste}` : ""}
              </Typography>
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" sx={{ color: SANGAM_TOKENS.inkMuted }}>
                Mother Tongue
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, wordBreak: "break-word" }}>
                {userProfile.mother_tounge || userProfile.mother_tongue || "—"}
              </Typography>
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" sx={{ color: SANGAM_TOKENS.inkMuted }}>
                Education
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, wordBreak: "break-word" }}>
                {userProfile.educational_qualification || "—"}
              </Typography>
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" sx={{ color: SANGAM_TOKENS.inkMuted }}>
                Occupation
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, wordBreak: "break-word" }}>
                {userProfile.occupation || "—"}
              </Typography>
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" sx={{ color: SANGAM_TOKENS.inkMuted }}>
                Marital Status
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, wordBreak: "break-word" }}>
                {userProfile.marital_status || "Unmarried"}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* Photo Gallery Section */}
      {allPhotos.length > 0 && (
        <SectionCard title={`Photo Gallery (${allPhotos.length})`} icon={<PhotoLibraryIcon />}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, 1fr)",
                sm: "repeat(3, 1fr)",
                md: "repeat(4, 1fr)",
              },
              gap: 2,
              width: "100%",
            }}
          >
            {allPhotos.map((photoUrl, pIdx) => {
              const isPrimary = photoUrl === userProfile.image;
              return (
                <Box
                  key={`gallery-thumb-${pIdx}`}
                  onClick={() => handleOpenLightbox(pIdx)}
                  sx={{
                    height: 180,
                    borderRadius: "12px",
                    overflow: "hidden",
                    border: isPrimary
                      ? `2px solid ${SANGAM_TOKENS.midnightInk}`
                      : `1px solid ${SANGAM_TOKENS.sandBorder}`,
                    cursor: "pointer",
                    position: "relative",
                    backgroundColor: SANGAM_TOKENS.sandSoft,
                    "&:hover": {
                      transform: "translateY(-2px)",
                      boxShadow: "0 6px 16px rgba(136, 19, 55, 0.12)",
                    },
                    transition: "transform 0.2s, box-shadow 0.2s",
                  }}
                >
                  <img
                    src={photoUrl}
                    alt={`${fullName} ${pIdx + 1}`}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  {isPrimary && (
                    <Chip
                      label="Primary"
                      size="small"
                      sx={{
                        position: "absolute",
                        bottom: 8,
                        left: 8,
                        backgroundColor: SANGAM_TOKENS.midnightInk,
                        color: SANGAM_TOKENS.champagneGold,
                        fontSize: "0.68rem",
                        height: 22,
                        fontWeight: 700,
                      }}
                    />
                  )}
                </Box>
              );
            })}
          </Box>
        </SectionCard>
      )}

      {/* Main Details Grid */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 2.5,
          alignItems: "start",
          width: "100%",
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", minWidth: 0, width: "100%" }}>
          <SectionCard title="Personal Information" icon={<PersonIcon />}>
            <DetailRow label="Full Name" value={fullName} />
            <DetailRow label="Gender" value={userProfile.gender} />
            <DetailRow
              label="Date of Birth"
              value={
                userProfile.date_of_birth
                  ? new Date(userProfile.date_of_birth).toLocaleDateString()
                  : null
              }
            />
            <DetailRow
              label="Age"
              value={
                (calculateAge(userProfile.date_of_birth) ?? userProfile.age)
                  ? `${calculateAge(userProfile.date_of_birth) ?? userProfile.age} Years`
                  : null
              }
            />
            <DetailRow label="Height" value={userProfile.height} />
            <DetailRow label="Marital Status" value={userProfile.marital_status} />
            <DetailRow
              label="Mother Tongue"
              value={userProfile.mother_tounge || userProfile.mother_tongue}
            />
            <DetailRow label="Profile Created For" value={userProfile.profilefor} />
            <DetailRow label="Blood Group" value={userProfile.bloodgroup} />
            <DetailRow
              label="Body Type & Complexion"
              value={[userProfile.body_type, userProfile.skin_type].filter(Boolean).join(" • ")}
            />
          </SectionCard>

          <SectionCard title="Religious & Horoscope Details" icon={<AstroIcon />}>
            <DetailRow label="Religion" value={userProfile.religion} />
            <DetailRow label="Caste" value={userProfile.caste} />
            <DetailRow label="Sub Caste" value={userProfile.subcaste} />
            <DetailRow label="Gotra" value={userProfile.gotra} />
            <DetailRow label="Rashi (Moon Sign)" value={userProfile.rashi} />
            <DetailRow label="Nakshatra" value={userProfile.nakshatra} />
            <DetailRow label="Sun Sign" value={userProfile.sunsign} />
          </SectionCard>

          <SectionCard title="Lifestyle & Habits" icon={<DietIcon />}>
            <DetailRow label="Dietary Habits" value={userProfile.diet} />
            <DetailRow label="Smoking" value={userProfile.smoke} />
            <DetailRow label="Drinking" value={userProfile.drink} />
            <DetailRow label="Any Other Info" value={userProfile.any_other_info} />
          </SectionCard>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", minWidth: 0, width: "100%" }}>
          <SectionCard title="Education & Career" icon={<SchoolIcon />}>
            <DetailRow label="Highest Qualification" value={userProfile.educational_qualification} />
            <DetailRow label="Occupation / Designation" value={userProfile.occupation} />
            <DetailRow label="Monthly / Annual Income" value={userProfile.income_per_month} />
            <DetailRow label="Work Location / Country" value={userProfile.occupation_country} />
          </SectionCard>

          <SectionCard title="Family Background" icon={<FamilyIcon />}>
            {Array.isArray(userProfile.parents) && userProfile.parents.length > 0 ? (
              userProfile.parents.map((p: any, idx: number) => (
                <React.Fragment key={`parent-view-${idx}`}>
                  <DetailRow label={`${p.relation || "Parent"}'s Name`} value={p.name} />
                  {(p.contact || p.mobile_no) && (
                    <DetailRow
                      label={`${p.relation || "Parent"}'s Contact`}
                      value={p.contact || p.mobile_no}
                    />
                  )}
                </React.Fragment>
              ))
            ) : (
              <>
                <DetailRow
                  label="Father's / Guardian's Name"
                  value={userProfile.parent_name || userProfile.name_of_parent}
                />
                {userProfile.father_contact && (
                  <DetailRow label="Father's Contact" value={userProfile.father_contact} />
                )}
                {userProfile.mother_contact && (
                  <DetailRow label="Mother's Contact" value={userProfile.mother_contact} />
                )}
              </>
            )}
            <DetailRow
              label="Brothers"
              value={`Married: ${Number(userProfile.brother_elder_married || 0) + Number(userProfile.brother_younger_married || 0)}, Unmarried: ${Number(userProfile.brother_elder_unmarried || 0) + Number(userProfile.brother_younger_unmarried || 0)}`}
            />
            <DetailRow
              label="Sisters"
              value={`Married: ${Number(userProfile.sister_elder_married || 0) + Number(userProfile.sister_younger_married || 0)}, Unmarried: ${Number(userProfile.sister_elder_unmarried || 0) + Number(userProfile.sister_younger_unmarried || 0)}`}
            />
          </SectionCard>

          <SectionCard title="Partner Preferences" icon={<FavoriteIcon />}>
            <DetailRow
              label="Preferred Age Range"
              value={
                userProfile.from_age_preference && userProfile.to_age_preference
                  ? `${userProfile.from_age_preference} - ${userProfile.to_age_preference} Years`
                  : null
              }
            />
            <DetailRow
              label="Preferred Height Range"
              value={
                userProfile.from_height_preference && userProfile.to_height_preference
                  ? `${userProfile.from_height_preference} to ${userProfile.to_height_preference}`
                  : null
              }
            />
            <DetailRow label="Caste Preference" value={userProfile.caste_preference} />
            <DetailRow label="Education Preference" value={userProfile.education_preference} />
            <DetailRow label="Marital Status Preference" value={userProfile.maritalstatus_preference} />
            <DetailRow
              label="Preferred Location / Country"
              value={userProfile.occupation_country_preference}
            />
          </SectionCard>

          <SectionCard title="Contact Information" icon={<PhoneIcon />}>
            <DetailRow
              label="Mobile Number"
              value={
                Array.isArray(userProfile.mobile_numbers) && userProfile.mobile_numbers.length > 0
                  ? userProfile.mobile_numbers.filter(Boolean).join(", ")
                  : userProfile.mobile_no || userProfile.contactinfo
              }
            />
            <DetailRow label="Email Address" value={userProfile.email_id || userProfile.username} />
            <DetailRow label="Residential Address" value={userProfile.address} />
            <DetailRow
              label="City & State"
              value={[userProfile.city, userProfile.state].filter(Boolean).join(", ")}
            />
            <DetailRow label="Pincode" value={userProfile.pincode} />
          </SectionCard>
        </Box>
      </Box>

      {/* Lightbox Dialog */}
      <Dialog
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: "rgba(136, 19, 55, 0.98)",
            color: "#ffffff",
            borderRadius: "16px",
            overflow: "hidden",
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: 2,
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#ffffff" }}>
            Photo Gallery ({allPhotos.length > 0 ? lightboxIndex + 1 : 0} of {allPhotos.length})
          </Typography>
          <IconButton onClick={() => setLightboxOpen(false)} sx={{ color: "#ffffff" }}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Box
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 360,
            maxHeight: "78vh",
            p: 2,
          }}
        >
          {allPhotos.length > 1 && (
            <IconButton
              onClick={handlePrevPhoto}
              aria-label="Previous photo"
              sx={{
                position: "absolute",
                left: 14,
                color: "#ffffff",
                backgroundColor: "rgba(0,0,0,0.6)",
                "&:hover": { backgroundColor: "rgba(0,0,0,0.9)" },
                zIndex: 5,
              }}
            >
              <NavigateBeforeIcon fontSize="large" />
            </IconButton>
          )}

          {allPhotos[lightboxIndex] && (
            <img
              src={allPhotos[lightboxIndex]}
              alt={`${fullName} full view`}
              style={{
                maxWidth: "100%",
                maxHeight: "72vh",
                objectFit: "contain",
                borderRadius: "8px",
              }}
            />
          )}

          {allPhotos.length > 1 && (
            <IconButton
              onClick={handleNextPhoto}
              aria-label="Next photo"
              sx={{
                position: "absolute",
                right: 14,
                color: "#ffffff",
                backgroundColor: "rgba(0,0,0,0.6)",
                "&:hover": { backgroundColor: "rgba(0,0,0,0.9)" },
                zIndex: 5,
              }}
            >
              <NavigateNextIcon fontSize="large" />
            </IconButton>
          )}
        </Box>
      </Dialog>
    </Box>
  );
};

export default ProfileView;
