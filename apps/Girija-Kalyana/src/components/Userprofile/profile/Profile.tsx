import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Snackbar,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useSearchParams } from "react-router-dom";
import TokenService from "../../token/tokenService";
import { useGetMemberDetails } from "../../api/User";
import ProfileView from "./ProfileView";
import About from "../profile/about/About";
import Education from "../profile/eduction/Education";
import FamilyReligious from "../profile/familyReligious/FamilyReligious";
import LifeStyle from "../profile/lifeStyle/LifeStyle";
import ParentsPrefer from "../profile/parentPreference/ParentsPrefer";
import Photos from "../profile/photo/Photos";
import PrivacySettings from "../profile/privacySettings/PrivacySettings";
import { SANGAM_TOKENS } from "../../../theme/theme";

const Profile = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(0);
  const [open, setOpen] = useState(false);

  const registerNo = TokenService.getRegistrationNo();
  const { data: userProfile, isLoading, refetch } = useGetMemberDetails(registerNo);

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    const editParam = searchParams.get("edit");
    if (tabParam !== null) {
      const parsed = Number(tabParam);
      if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 6) {
        setValue(parsed);
        setIsEditing(true);
      }
    } else if (editParam === "1" || editParam === "true") {
      setIsEditing(true);
    }
  }, [searchParams]);

  const handleClose = (_event: any, reason?: string) => {
    if (reason === "clickaway") return;
    setOpen(false);
  };

  const handleChange = (_event: any, newValue: number) => {
    setValue(newValue);
    setSearchParams({ tab: String(newValue), edit: "1" }, { replace: true });
  };

  const handleSaved = () => {
    setOpen(true);
    refetch();
  };

  const handleOpenEditTab = (tabIndex: number) => {
    setValue(tabIndex);
    setIsEditing(true);
    setSearchParams({ tab: String(tabIndex), edit: "1" }, { replace: true });
  };

  const handleExitEdit = () => {
    setIsEditing(false);
    setSearchParams({}, { replace: true });
  };

  const renderContent = () => {
    switch (value) {
      case 0:
        return <About render={handleSaved} />;
      case 1:
        return <FamilyReligious render={handleSaved} />;
      case 2:
        return <Education render={handleSaved} />;
      case 3:
        return <Photos />;
      case 4:
        return <LifeStyle render={handleSaved} />;
      case 5:
        return <ParentsPrefer render={handleSaved} />;
      case 6:
        return <PrivacySettings />;
      default:
        return null;
    }
  };

  const tabs = [
    "About & Personal",
    "Family & Religious",
    "Education & Career",
    "Photos",
    "LifeStyle",
    "Partner's Preference",
    "Privacy Settings",
  ];

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  if (!isEditing) {
    return (
      <Box sx={{ py: { xs: 1, sm: 2 } }}>
        <ProfileView
          userProfile={userProfile}
          isOwner={true}
          onEdit={() => setIsEditing(true)}
          onEditTab={handleOpenEditTab}
        />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        py: { xs: 1, sm: 2 },
        maxWidth: 1100,
        mx: "auto",
        width: "100%",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.5 },
          mb: 2.5,
          borderRadius: "16px",
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          backgroundColor: SANGAM_TOKENS.card,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={handleExitEdit}
            variant="outlined"
            sx={{
              borderColor: SANGAM_TOKENS.sandBorder,
              color: SANGAM_TOKENS.inkPrimary,
              fontWeight: 600,
              borderRadius: "10px",
              "&:hover": {
                borderColor: SANGAM_TOKENS.midnightInk,
                backgroundColor: SANGAM_TOKENS.parchment,
              },
            }}
          >
            Back to Bio-Data
          </Button>
          <Typography
            variant="h6"
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "1.2rem",
              fontWeight: 700,
              color: SANGAM_TOKENS.inkPrimary,
            }}
          >
            Edit Profile
          </Typography>
        </Box>

        <Typography variant="caption" sx={{ color: SANGAM_TOKENS.inkMuted }}>
          Changes saved here update your matrimonial bio-data immediately.
        </Typography>
      </Paper>

      <Snackbar open={open} autoHideDuration={3000} onClose={handleClose}>
        <Alert onClose={() => setOpen(false)} severity="success" variant="filled" sx={{ width: "100%" }}>
          Profile Section Updated Successfully
        </Alert>
      </Snackbar>

      <Box sx={{ mb: 2.5, borderBottom: `1px solid ${SANGAM_TOKENS.sandBorder}` }}>
        <Tabs
          value={value}
          onChange={handleChange}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="profile edit tabs"
          sx={{
            "& .MuiTabs-indicator": {
              backgroundColor: SANGAM_TOKENS.sindoorRose,
              height: 3,
              borderRadius: "3px 3px 0 0",
            },
            "& .MuiTab-root": {
              fontWeight: 600,
              fontSize: "0.88rem",
              textTransform: "none",
              color: SANGAM_TOKENS.inkMuted,
              "&.Mui-selected": {
                color: SANGAM_TOKENS.sindoorRose,
                fontWeight: 700,
              },
            },
          }}
        >
          {tabs.map((tab) => (
            <Tab key={tab} label={tab} />
          ))}
        </Tabs>
      </Box>

      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3.5 },
          borderRadius: "16px",
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          backgroundColor: SANGAM_TOKENS.card,
          minHeight: 400,
        }}
      >
        {renderContent()}
      </Paper>
    </Box>
  );
};

export default Profile;
