import { useEffect, useState } from "react";
import { FaBars } from "react-icons/fa";
import {
  Avatar,
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  Box,
  CssBaseline,
  Menu,
  MenuItem,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  TextField,
  useMediaQuery,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import TokenService from "../../token/tokenService";
import {
  useChangePassword,
  useGetMemberDetails,
} from "../../api/User";
import { toast } from "react-toastify";
import { LoadingComponent } from "../../../App";
import SidebarMenu from "../../sidebar/SidebarMenu";
import BottomNav from "../../common/BottomNav";

const drawerWidth = 240;

const theme = createTheme({
  typography: {
    fontFamily: "Outfit sans-serif",
  },
});

const UserNavBar = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [openLogoutDialog, setOpenLogoutDialog] = useState(false);
  const [openChangePasswordDialog, setOpenChangePasswordDialog] =
    useState(false);
  const isLargeScreen = useMediaQuery("(min-width:900px)");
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

  const { mutate: changePassword, isPending } = useChangePassword();

  // Determine the selected item based on current route
  const getSelectedItemFromRoute = () => {
    const path = location.pathname;
    if (path.includes("userdashboard")) return "Dashboard";
    if (path.includes("profile")) return "My Profile";
    if (path.includes("MyMatches")) return "My Matches";
    if (path.includes("myintrest")) return "My Interest";
    if (path.includes("viewAll")) return "View All";
    if (path.includes("search")) return "Search";
    return "Dashboard"; // Default to Dashboard
  };

  const [selectedItem, setSelectedItem] = useState(getSelectedItemFromRoute());

  // Update selected item when route changes
  useEffect(() => {
    setSelectedItem(getSelectedItemFromRoute());
  }, [location.pathname]);

  useEffect(() => {
    if (isError) {
      toast.error(error.message);
    }
  }, [isError, error]);

  const handleMenuOpen = (event) => {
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

  const handlePasswordChange = (e) => {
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
        onError: (error: any) => {
          toast.error(
            error?.response?.data?.message || "Failed to change password"
          );
        },
      }
    );
  };

  const handleDashboardClick = () => {
    navigation("/user/userdashboard");
  };

  const handleProfileClick = () => {
    navigation("/user/profile");
  };

  const handleMatchesClick = () => {
    navigation("/user/MyMatches");
  };

  const handleInterestClick = () => {
    navigation("/user/myintrest");
  };

  const handleViewAllClick = () => {
    navigation("/user/viewAll");
  };

  const handleSearchClick = () => {
    navigation("/user/search");
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  useEffect(() => {
    setIsSidebarOpen(isLargeScreen);
  }, [isLargeScreen]);

  // On first render, ensure we're on the dashboard if no specific route is set
  useEffect(() => {
    if (location.pathname === "/user" || location.pathname === "/user/") {
      navigation("/user/userDashboard");
    }
  }, [location.pathname, navigation]);

  // Close sidebar on small screens when a menu item is clicked
  const handleMenuItemClick = (handler) => {
    if (!isLargeScreen) {
      setIsSidebarOpen(false);
    }
    handler();
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: "flex" }}>
        <CssBaseline />

        <AppBar
          position="fixed"
          sx={{
            zIndex: (theme) => theme.zIndex.drawer + 1,
            background: "#0F172A",
            height: { xs: "52px", sm: "60px" },
            boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <Toolbar
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              minHeight: { xs: "52px !important", sm: "60px !important" },
            }}
          >
            {!isLargeScreen && (
              <IconButton edge="start" color="inherit" onClick={toggleSidebar}>
                <FaBars style={{ fontSize: "20px" }} />
              </IconButton>
            )}

            <Box sx={{ textAlign: "left", width: "100%" }}>
              <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
                <Typography variant="h6" noWrap component="div">
                  Sangam Sathi
                </Typography>
              </Link>
            </Box>

            <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
              <Typography
                color="#fff"
                fontFamily={"Outfit sans-serif"}
                fontSize={"20px"}
                marginRight={"10px"}
                textTransform={"capitalize"}
              >
                {userProfile?.full_name || userProfile?.fullname || userProfile?.first_name || "User"}
              </Typography>
              <Avatar
                src={userProfile?.image}
                sx={{
                  color: "black",
                  fontWeight: "500px",
                  textTransform: "uppercase",
                }}
              >
                {(userProfile?.full_name || userProfile?.fullname || userProfile?.first_name || "U")[0]}
              </Avatar>
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
            >
              <MenuItem onClick={() => handleMenuItemClick(handleProfileClick)}>
                My Profile
              </MenuItem>
              <MenuItem onClick={handleOpenChangePassword}>
                <Box display="flex" alignItems="center">
                  Change Password
                </Box>
              </MenuItem>
              <MenuItem onClick={handleOpenLogoutDialog}>Logout</MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        <Drawer
          variant="persistent"
          open={isSidebarOpen}
          sx={{
            width: isSidebarOpen ? drawerWidth : 0,
            flexShrink: 0,
            [`& .MuiDrawer-paper`]: {
              width: isSidebarOpen ? drawerWidth : 0,
              boxSizing: "border-box",
              background: "#0F172A",
              color: "#fff",
              borderRight: "1px solid rgba(255, 255, 255, 0.08)",
              transition: "width 0.6s ease, opacity 0.6s ease",
              opacity: isSidebarOpen ? 1 : 0,
            },
          }}
        >
          <Toolbar />
          <SidebarMenu
            selectedItem={selectedItem}
            handleDashboardClick={() =>
              handleMenuItemClick(handleDashboardClick)
            }
            handleProfileClick={() => handleMenuItemClick(handleProfileClick)}
            handleMatchesClick={() => handleMenuItemClick(handleMatchesClick)}
            handleInterestClick={() => handleMenuItemClick(handleInterestClick)}
            handleViewAllClick={() => handleMenuItemClick(handleViewAllClick)}
            handleSearchClick={() => handleMenuItemClick(handleSearchClick)}
            handleOpenLogoutDialog={handleOpenLogoutDialog}
            userProfile={userProfile}
          />
        </Drawer>

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            marginTop: 1,
            paddingLeft: isSidebarOpen ? `30px` : "20px",
            pb: { xs: "64px", md: 2 },
            transition: "padding-left 0.4s ease",
          }}
        >
          <Toolbar sx={{ minHeight: { xs: "52px !important", sm: "60px !important" } }} />
          <Outlet />
        </Box>
        <BottomNav />

        <Dialog
          open={openLogoutDialog}
          onClose={handleCloseLogoutDialog}
          aria-labelledby="alert-dialog-title"
          aria-describedby="alert-dialog-description"
        >
          <DialogTitle sx={{ fontWeight: 600, color: "black" }} id="alert-dialog-title">
            Confirm Logout
          </DialogTitle>

          <DialogContent>
            <DialogContentText
              id="alert-dialog-description"
              sx={{ color: "black" }}
            >
              Are you sure you want to logout from your account?
            </DialogContentText>
          </DialogContent>

          <DialogActions>
            <Button
              onClick={handleCloseLogoutDialog}
              variant="outlined"
              sx={{
                textTransform: "capitalize",
                fontSize: "18px",
                fontWeight: 500,
                color: "black",
                borderColor: "black",
                "&:hover": {
                  backgroundColor: "#f0f0f0",
                  borderColor: "black",
                },
              }}
            >
              Cancel
            </Button>

            <Button
              onClick={handleConfirmLogout}
              color="error"
              variant="contained"
              autoFocus
              sx={{
                textTransform: "capitalize",
                fontSize: "18px",
                fontWeight: 500,
                "&:hover": {
                  backgroundColor: "#d32f2f",
                },
              }}
            >
              Logout
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog
          open={openChangePasswordDialog}
          onClose={handleCloseChangePassword}
          aria-labelledby="form-dialog-title"
        >
          <DialogTitle sx={{ fontWeight: "bold" }} id="form-dialog-title">
            Change Password
          </DialogTitle>
          <DialogContent>
            <DialogContentText
              sx={{
                fontSize: { xs: "0.875rem", sm: "1rem" },
                lineHeight: { xs: 1.3, sm: 1.5 },
              }}
            >
              Please enter your current password and new password.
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
          <DialogActions>
            <Button
              onClick={handleCloseChangePassword}
              sx={{
                textTransform: "capitalize",
                fontSize: "18px",
                fontWeight: 400,
                "&:hover": {
                  backgroundColor: "transparent",
                },
              }}
              color="primary"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitPasswordChange}
              sx={{
                textTransform: "capitalize",
                fontSize: "18px",
                color: "green",
                fontWeight: 400,
                "&:hover": {
                  backgroundColor: "transparent",
                },
              }}
              disabled={isPending}
            >
              {isPending ? "Changing..." : "Submit"}
            </Button>
          </DialogActions>
        </Dialog>

        {isLoading && <LoadingComponent />}
      </Box>
    </ThemeProvider>
  );
};

export default UserNavBar;
