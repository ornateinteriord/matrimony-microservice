import { Suspense, useEffect, useState } from "react";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import {
  SearchRounded,
  WorkspacePremium,
} from "@mui/icons-material";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import TokenService from "../../token/tokenService";
import {
  useChangePassword,
  useGetMemberDetails,
  useInterestCountsQuery,
  useUserInteractionSets,
} from "../../api/User";
import { toast } from "../../../utils/toast";
import TabContentSkeleton from "../../common/TabContentSkeleton";
import SidebarMenu from "../../sidebar/SidebarMenu";
import BottomNav from "../../common/BottomNav";
import ExplorePremiumSheet from "../../common/ExplorePremiumSheet";
import { resolveMembershipStatus } from "../../../utils/membership";
import { SANGAM_TOKENS } from "../../../theme/theme";

const drawerWidth = 248;

export interface UserLayoutContext {
  openExplorePremium: (contextMessage?: string) => void;
  userProfile: any;
}

const UserNavBar = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [openLogoutDialog, setOpenLogoutDialog] = useState(false);
  const [openChangePasswordDialog, setOpenChangePasswordDialog] = useState(false);
  const [explorePremiumOpen, setExplorePremiumOpen] = useState(false);
  const [exploreContextMessage, setExploreContextMessage] = useState<string | undefined>(undefined);

  const location = useLocation();
  const navigation = useNavigate();

  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const registerNo = TokenService.getRegistrationNo();

  const {
    data: userProfile,
    isLoading,
    isError,
    error,
  } = useGetMemberDetails(registerNo);

  const { data: counts } = useInterestCountsQuery(registerNo);
  const { data: interactionSets } = useUserInteractionSets(registerNo);
  const { mutate: changePassword, isPending } = useChangePassword();

  const membership = resolveMembershipStatus(userProfile, TokenService.getRole());

  const getSelectedItemFromRoute = () => {
    const path = location.pathname.toLowerCase();
    if (path.includes("userdashboard")) return "Home & Activity";
    if (path.includes("profile")) return "My Bio-Data";
    if (path.includes("mymatches")) return "Discover Matches";
    if (path.includes("myintrest") || path.includes("myinterest")) return "Interests";
    if (path.includes("saved") || path.includes("shortlisted")) return "Saved Profiles";
    if (path.includes("viewall")) return "Browse All";
    if (path.includes("search")) return "Search";
    return "Home & Activity";
  };

  const [selectedItem, setSelectedItem] = useState(getSelectedItemFromRoute());

  useEffect(() => {
    setSelectedItem(getSelectedItemFromRoute());
  }, [location.pathname]);

  useEffect(() => {
    if (isError && error) {
      toast.error((error as any).message || "Failed to load profile");
    }
  }, [isError, error]);

  useEffect(() => {
    if (location.pathname === "/user" || location.pathname === "/user/") {
      navigation("/user/userDashboard", { replace: true });
    }
  }, [location.pathname, navigation]);

  const handleOpenExplorePremium = (msg?: string) => {
    setExploreContextMessage(msg);
    setExplorePremiumOpen(true);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleOpenLogoutDialog = () => {
    setOpenLogoutDialog(true);
    handleMenuClose();
  };

  const handleCloseLogoutDialog = () => {
    setOpenLogoutDialog(false);
  };

  const handleConfirmLogout = () => {
    handleCloseLogoutDialog();
    TokenService.removeToken();
    window.dispatchEvent(new Event("storage"));
    navigation("/", { replace: true });
  };

  const handleOpenChangePassword = () => {
    setOpenChangePasswordDialog(true);
    handleMenuClose();
  };

  const handleCloseChangePassword = () => {
    setOpenChangePasswordDialog(false);
    setPasswordData({
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmitPasswordChange = () => {
    if (passwordData.oldPassword === passwordData.newPassword) {
      toast.error("New password cannot be the same as the old password.");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New password and confirm password don't match");
      return;
    }

    changePassword(
      {
        registrationNo: registerNo,
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword,
      },
      {
        onSuccess: () => {
          toast.success("Password changed successfully");
          handleCloseChangePassword();
        },
        onError: (err: any) => {
          toast.error(err?.response?.data?.message || "Failed to change password");
        },
      }
    );
  };

  const displayName =
    userProfile?.full_name ||
    userProfile?.fullname ||
    userProfile?.first_name ||
    "Member";

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100dvh",
        width: "100%",
        backgroundColor: SANGAM_TOKENS.parchment,
      }}
    >
      {/* Top App Bar (Sticky in document flow so content never renders clipped underneath) */}
      <AppBar
        position="sticky"
        sx={{
          top: 0,
          left: 0,
          right: 0,
          width: "100%",
          m: 0,
          flexShrink: 0,
          boxSizing: "border-box",
          borderRadius: 0,
          zIndex: (theme) => ({
            xs: theme.zIndex.appBar,
            md: theme.zIndex.drawer + 1,
          }),
          backgroundColor: SANGAM_TOKENS.midnightInk,
          boxShadow: "0 2px 10px rgba(136, 19, 55, 0.12)",
          borderBottom: "1px solid rgba(212, 175, 55, 0.22)",
          paddingTop: "env(safe-area-inset-top, 0px)",
        }}
      >
        <Toolbar
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
            boxSizing: "border-box",
            height: { xs: "56px", md: "62px" },
            minHeight: { xs: "56px !important", md: "62px !important" },
            px: { xs: 1.75, md: 3 },
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
            <Link
              to="/user/userDashboard"
              style={{
                textDecoration: "none",
                color: "inherit",
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <Box
                component="img"
                src="/girija-logo.png"
                alt="Girija Kalyana"
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: "8px",
                  objectFit: "cover",
                  border: "1px solid rgba(212, 175, 55, 0.45)",
                  flexShrink: 0,
                }}
              />
              <Typography
                variant="h6"
                noWrap
                sx={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontWeight: 700,
                  fontSize: { xs: "1.18rem", md: "1.35rem" },
                  color: "#FFFFFF",
                  letterSpacing: "0.01em",
                }}
              >
                Girija Kalyana
              </Typography>
            </Link>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.75, md: 1.5 }, flexShrink: 0 }}>
            {membership.isFree && (
              <Chip
                icon={
                  <WorkspacePremium
                    sx={{ fontSize: "15px !important", color: `${SANGAM_TOKENS.inkPrimary} !important` }}
                  />
                }
                label="Explore Plans"
                size="small"
                clickable
                onClick={() => handleOpenExplorePremium()}
                sx={{
                  backgroundColor: SANGAM_TOKENS.champagneGold,
                  color: SANGAM_TOKENS.inkPrimary,
                  fontWeight: 800,
                  fontSize: "0.74rem",
                  height: 30,
                  borderRadius: "10px",
                  "&:hover": { backgroundColor: "#C49B26" },
                }}
              />
            )}

            <IconButton
              aria-label="Search profiles"
              onClick={() => navigation("/user/search")}
              sx={{
                display: { xs: "none", md: "inline-flex" },
                color: "rgba(255,255,255,0.85)",
              }}
            >
              <SearchRounded />
            </IconButton>

            <IconButton
              onClick={handleMenuOpen}
              aria-label="Account menu"
              sx={{
                p: 0.5,
                borderRadius: "12px",
                gap: 1,
                "&:hover": { backgroundColor: "rgba(255,255,255,0.08)" },
              }}
            >
              <Typography
                sx={{
                  display: { xs: "none", sm: "block" },
                  color: "#FFFFFF",
                  fontSize: "0.92rem",
                  fontWeight: 600,
                  maxWidth: 160,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  textTransform: "capitalize",
                }}
              >
                {displayName}
              </Typography>
              <Avatar
                src={userProfile?.image}
                alt={displayName}
                sx={{
                  width: 36,
                  height: 36,
                  backgroundColor: SANGAM_TOKENS.champagneGold,
                  color: SANGAM_TOKENS.inkPrimary,
                  fontWeight: 700,
                  fontSize: "0.95rem",
                  border: "2px solid rgba(255,255,255,0.3)",
                }}
              >
                {displayName[0]?.toUpperCase() || "M"}
              </Avatar>
            </IconButton>
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <MenuItem
              onClick={() => {
                handleMenuClose();
                navigation("/user/userDashboard");
              }}
            >
              Home &amp; Activity
            </MenuItem>
            <MenuItem
              onClick={() => {
                handleMenuClose();
                navigation("/user/profile");
              }}
            >
              My Bio-Data
            </MenuItem>
            <MenuItem
              onClick={() => {
                handleMenuClose();
                handleOpenExplorePremium();
              }}
            >
              Explore Membership
            </MenuItem>
            <MenuItem onClick={handleOpenChangePassword}>Change Password</MenuItem>
            <MenuItem onClick={handleOpenLogoutDialog} sx={{ color: SANGAM_TOKENS.sindoorRose }}>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Below-AppBar Workspace Row: Persistent Rail (md+) + Main Scrollable Document */}
      <Box sx={{ display: "flex", flex: 1, width: "100%", alignItems: "flex-start" }}>
        {/* Desktop Persistent Editorial Rail (never mounted on <900px where BottomNav owns navigation) */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", md: "block" },
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              top: "62px",
              height: "calc(100dvh - 62px)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              backgroundColor: SANGAM_TOKENS.midnightInk,
              color: "#FFFFFF",
              borderRight: "1px solid rgba(212, 175, 55, 0.2)",
              borderRadius: 0,
            },
          }}
        >
          <SidebarMenu
            selectedItem={selectedItem}
            handleDashboardClick={() => navigation("/user/userDashboard")}
            handleProfileClick={() => navigation("/user/profile")}
            handleMatchesClick={() => navigation("/user/MyMatches")}
            handleInterestClick={() => navigation("/user/myintrest")}
            handleSavedClick={() => navigation("/user/saved")}
            handleViewAllClick={() => navigation("/user/viewAll")}
            handleSearchClick={() => navigation("/user/search")}
            handleOpenLogoutDialog={handleOpenLogoutDialog}
            onExplorePremium={() => handleOpenExplorePremium()}
            receivedInterestCount={counts?.received || 0}
            userProfile={userProfile}
          />
        </Drawer>

        {/* Main Content Workspace with Symmetric Margins & Safe-Area Bottom Clearance */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            width: "100%",
            px: { xs: 1.5, sm: 2.5, md: 3.5 },
            pt: { xs: 1.5, sm: 2.25, md: 3 },
            pb: { xs: "calc(92px + env(safe-area-inset-bottom, 0px))", md: 5 },
          }}
        >
          <Box sx={{ maxWidth: 1360, mx: "auto", width: "100%" }}>
            <Suspense fallback={<TabContentSkeleton />}>
              <Outlet
                context={
                  {
                    openExplorePremium: handleOpenExplorePremium,
                    userProfile,
                  } satisfies UserLayoutContext
                }
              />
            </Suspense>
          </Box>
        </Box>
      </Box>

      {/* Native Android M3 Bottom Nav */}
      <BottomNav />

      {/* Explore Premium Sheet */}
      <ExplorePremiumSheet
        open={explorePremiumOpen}
        onClose={() => setExplorePremiumOpen(false)}
        userProfile={userProfile}
        receivedCount={counts?.received || 0}
        receivedProfiles={interactionSets?.receivedProfiles || []}
        contextMessage={exploreContextMessage}
      />

      {/* Logout Dialog */}
      <Dialog
        open={openLogoutDialog}
        onClose={handleCloseLogoutDialog}
        aria-labelledby="logout-dialog-title"
      >
        <DialogTitle id="logout-dialog-title" sx={{ fontWeight: 700 }}>
          Confirm Logout
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to sign out of your Girija Kalyana account?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseLogoutDialog} variant="outlined">
            Cancel
          </Button>
          <Button
            onClick={handleConfirmLogout}
            variant="contained"
            autoFocus
            sx={{
              backgroundColor: SANGAM_TOKENS.sindoorRose,
              "&:hover": { backgroundColor: SANGAM_TOKENS.sindoorHover },
            }}
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog
        open={openChangePasswordDialog}
        onClose={handleCloseChangePassword}
        aria-labelledby="change-password-dialog-title"
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle id="change-password-dialog-title" sx={{ fontWeight: 700 }}>
          Change Password
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 1.5, fontSize: "0.9rem" }}>
            Enter your current password and choose a new password.
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            name="oldPassword"
            label="Current Password"
            type="password"
            fullWidth
            value={passwordData.oldPassword}
            onChange={handlePasswordChange}
          />
          <TextField
            margin="dense"
            name="newPassword"
            label="New Password"
            type="password"
            fullWidth
            value={passwordData.newPassword}
            onChange={handlePasswordChange}
          />
          <TextField
            margin="dense"
            name="confirmPassword"
            label="Confirm New Password"
            type="password"
            fullWidth
            value={passwordData.confirmPassword}
            onChange={handlePasswordChange}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseChangePassword} variant="outlined">
            Cancel
          </Button>
          <Button
            onClick={handleSubmitPasswordChange}
            variant="contained"
            disabled={isPending}
          >
            {isPending ? "Changing..." : "Update Password"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserNavBar;
