import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  useMediaQuery,
  useTheme,
  Switch,
  FormControlLabel,
} from "@mui/material";
import { FaRegImage } from "react-icons/fa";
import {
  useGetMemberDetails,
  useUpdateProfile,
} from "../../../api/User";
import TokenService from "../../../token/tokenService";

const privacyOptions = [
  {
    label: "Display Photo",
    value: "enable",
    description: "Show your photo to all users",
  },
  {
    label: "Display Only to Paid Users",
    value: "Premiumuser",
    description: "Only visible to premium members",
  },
  {
    label: "Display Photo on Request",
    value: "requestuser",
    description: "Users must request to view your photo",
  },
];

const PrivacySettings = () => {
  const theme = useTheme();
  const registerNo = TokenService.getRegistrationNo();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { data: userProfile, isLoading } = useGetMemberDetails(registerNo);
  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile();

  // Initialize state based on userProfile
  const [settings, setSettings] = useState({
    enable: false,
    Premiumuser: false,
    requestuser: false,
  });

  // Update state when userProfile loads
  useEffect(() => {
    if (userProfile) {
      setSettings({
        enable: userProfile.secure_image === "enable",
        Premiumuser: userProfile.secure_image === "Premiumuser",
        requestuser: userProfile.secure_image === "requestuser",
      });
    }
  }, [userProfile]);

  const handleToggle = (option) => {
    const newSettings = {
      enable: false,
      Premiumuser: false,
      requestuser: false,
    };

    // Only allow one option to be selected at a time (radio button behavior)
    newSettings[option.value] = !settings[option.value];

    setSettings(newSettings);

    // Update the profile with the new secure_image value
    updateProfile({
      registration_no: registerNo,
      secure_image: newSettings[option.value] ? option.value : "disable",
    });
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <Box
      sx={{
        padding: isMobile ? "0px" : "20px",
        maxWidth: "100%",
        margin: "auto",
        width: "100%",
        mt: 1,
      }}
    >
      <Typography variant="body1" sx={{ mb: 3 }}>
        {userProfile?.image_verification === "active" ? (
          <Box component="span" sx={{ color: "#157F59", fontWeight: 600, fontSize: isMobile ? "0.95rem" : "1.1rem" }}>
            Your photo is verified and visible to all by default. Choose who can see it (Silver &amp; Premium members always see verified photos clearly):
          </Box>
        ) : userProfile?.image ? (
          <Box component="span" sx={{ color: "#B45309", fontWeight: 600, fontSize: isMobile ? "0.95rem" : "1.1rem" }}>
            Please verify your photo to access privacy settings.
          </Box>
        ) : (
          <Box component="span" sx={{ color: "#B4233C", fontWeight: 600, fontSize: isMobile ? "0.95rem" : "1.1rem" }}>
            Please upload a profile photo to access privacy settings.
          </Box>
        )}
      </Typography>

      <Box
  sx={{
    display: "flex",
    justifyContent: "center",
    width: "100%",
  }}
>
  <Box
    sx={{
      display: "grid",
      gap: 2,
      width: "100%",
      maxWidth: 580,
      gridTemplateColumns: "1fr",
    }}
  >
    {privacyOptions.map((option, index) => (
      <Box
        key={index}
        sx={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          p: { xs: 1.5, sm: 2 },
          borderRadius: "14px",
          backgroundColor: "#FFFFFF",
          border: "1px solid #EAE2D6",
          transition: "0.2s",
          opacity: userProfile?.image_verification === "active" ? 1 : 0.65,
          pointerEvents:
            userProfile?.image_verification === "active" ? "auto" : "none",
          "&:hover": {
            backgroundColor: "#FAF7F2",
          },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.75, minWidth: 0 }}>
          <FaRegImage size={isMobile ? 22 : 28} color="#0B192C" />
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h6"
              sx={{
                fontSize: { xs: "15px", md: "17px" },
                color: "#1A1625",
                fontWeight: 700,
              }}
            >
              {option.label}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "#5E576B",
                fontSize: "0.85rem",
              }}
            >
              {option.description}
            </Typography>
          </Box>
        </Box>

        <Switch
          checked={settings[option.value]}
          onChange={() => handleToggle(option)}
          color="primary"
          inputProps={{ "aria-label": option.label }}
          disabled={
            userProfile?.image_verification !== "active" || isUpdating
          }
        />
      </Box>
    ))}
  </Box>
</Box>

    </Box>
  );
};

export default PrivacySettings;
