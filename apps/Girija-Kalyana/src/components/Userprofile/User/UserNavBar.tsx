import { useEffect, useState, Suspense } from "react";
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
  InputAdornment,
} from "@mui/material";
import { Visibility, VisibilityOff, Settings, Help } from "@mui/icons-material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import TokenService from "../../token/tokenService";
import { useChangePassword,
  useGetMemberDetails,
} from "../../api/User";
import { useRaiseTicket } from "../../api/Payment";
import IncompletePaymentTicket from "../IncompletePaymentTicket/IncompletePaymentTicket";
import { toast } from "react-toastify";
import { LoadingComponent } from "../../../App";
import SidebarMenu from "../../sidebar/SidebarMenu";
import PageBlurLoader from "../../common/PageBlurLoader";

const drawerWidth = 260;

const UserNavBar = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [openLogoutDialog, setOpenLogoutDialog] = useState(false);
  const [openChangePasswordDialog, setOpenChangePasswordDialog] =
    useState(false);
  const [openHelpMenu, setOpenHelpMenu] = useState(false);
  const [helpAnchorEl, setHelpAnchorEl] = useState(null);
  const isLargeScreen = useMediaQuery("(min-width:900px)");
  const location = useLocation();
  const navigation = useNavigate();

  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [ticketDialogOpen, setTicketDialogOpen] = useState(false);

  const registerNo = TokenService.getRegistrationNo();

  const {
    data: userProfile,
    isLoading,
    isError,
    error,
  } = useGetMemberDetails(registerNo);

  const { mutate: raiseTicket, isPending: isRaisingTicket } = useRaiseTicket();

  const { mutate: changePassword, isPending } = useChangePassword();

  // Determine the selected item based on current route
  const getSelectedItemFromRoute = () => {
    const path = location.pathname;
    if (path.includes("userdashboard")) return "Dashboard";
    if (path.includes("profile")) return "My Profile";
    if (path.includes("MyMatches")) return "My Matches";
    if (path.includes("myintrest")) return "My Interest";
    if (path.includes("directory")) return "Member Directory";
    if (path.includes("viewAll")) return "View All";
    if (path.includes("search")) return "Search";
    return "Dashboard"; // Default to Dashboard
  };

  const [selectedItem, setSelectedItem] = useState(getSelectedItemFromRoute());

  // Update selected item and scroll to top when route changes
  useEffect(() => {
    setSelectedItem(getSelectedItemFromRoute());
    window.scrollTo({ top: 0, behavior: "smooth" });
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

  const handleHelpMenuOpen = (event) => {
    setHelpAnchorEl(event.currentTarget);
    setOpenHelpMenu(true);
  };

  const handleHelpMenuClose = () => {
    setHelpAnchorEl(null);
    setOpenHelpMenu(false);
  };

  const handleRaiseTicket = () => {
    setTicketDialogOpen(true);
    handleHelpMenuClose();
  };

  const handleCloseTicketDialog = () => {
    setTicketDialogOpen(false);
  };

  const handleTicketSubmit = (orderId, description, images) => {
    raiseTicket(
      { orderId, description, images },
      {
        onSuccess: () => {
          handleCloseTicketDialog();
        },
      }
    );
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
        onError: (error) => {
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
    <>
      <Box sx={{ display: "flex" }}>
        <CssBaseline />

      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          background: "linear-gradient(135deg, #542030 0%, #722F43 100%)",
          height: "62px",
          boxShadow: "0 4px 16px rgba(84, 32, 48, 0.18)",
          borderBottom: "2px solid #C49A55",
        }}
      >
          <Toolbar
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              minHeight: "62px !important",
            }}
          >
            {!isLargeScreen && (
              <IconButton edge="start" color="inherit" onClick={toggleSidebar} aria-label="Toggle menu" sx={{ mr: 1, width: 44, height: 44 }}>
                <FaBars style={{ fontSize: "18px" }} />
              </IconButton>
            )}

            <Box sx={{ display: "flex", alignItems: "center", flexGrow: 1 }}>
              <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
                <Typography
                  variant="h6"
                  noWrap
                  component="div"
                  sx={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontWeight: 700,
                    fontSize: { xs: "1.1rem", sm: "1.3rem" },
                    letterSpacing: "0.02em",
                    color: "#FAF6F0",
                  }}
                >
                  Girija Kalyana
                </Typography>
              </Link>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexShrink: 0 }}>
              <IconButton onClick={handleMenuOpen} aria-label="Account menu" sx={{ p: 0.5, borderRadius: "10px" }}>
                <Typography
                  sx={{
                    display: { xs: "none", md: "block" },
                    color: "#FAF6F0",
                    fontSize: "0.92rem",
                    fontWeight: 600,
                    marginRight: "8px",
                    textTransform: "capitalize",
                    maxWidth: 160,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {userProfile?.full_name || userProfile?.fullname || userProfile?.first_name || "User"}
                </Typography>
                <Avatar
                  src={userProfile?.image}
                  sx={{
                    width: 36,
                    height: 36,
                    backgroundColor: "#C49A55",
                    color: "#292323",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    border: "2px solid #FAF6F0",
                  }}
                >
                  {(userProfile?.full_name || userProfile?.fullname || userProfile?.first_name || "U")[0]}
                </Avatar>
              </IconButton>

              {/* Help/Settings Icon */}
              <IconButton onClick={handleHelpMenuOpen} aria-label="Help and settings" sx={{ ml: 0.25, width: 42, height: 42 }}>
                <Settings sx={{ color: "#FAF6F0", fontSize: 21 }} />
              </IconButton>
            </Box>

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

            {/* Help Menu */}
            <Menu
              anchorEl={helpAnchorEl}
              open={openHelpMenu}
              onClose={handleHelpMenuClose}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
            >
              <MenuItem onClick={handleRaiseTicket}>
                Raise Ticket
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        <Drawer
          variant={isLargeScreen ? "persistent" : "temporary"}
          open={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          sx={{
            width: isLargeScreen && isSidebarOpen ? drawerWidth : 0,
            flexShrink: 0,
            [`& .MuiDrawer-paper`]: {
              width: drawerWidth,
              boxSizing: "border-box",
              background: "linear-gradient(180deg, #542030 0%, #722F43 100%)",
              color: "#fff",
              borderRight: "1px solid rgba(196, 154, 85, 0.25)",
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
            minWidth: 0,
            minHeight: "100vh",
            backgroundColor: "#FAF6F0",
            paddingLeft: { xs: 0, sm: "12px", md: "20px" },
            paddingRight: { xs: 0, sm: "12px", md: "20px" },
            pb: { xs: "92px", md: 5 },
          }}
        >
          <Toolbar />
          <Suspense fallback={<PageBlurLoader message="Loading..." />}>
            <Outlet />
          </Suspense>
        </Box>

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
              type={showOldPassword ? "text" : "password"}
              fullWidth
              value={passwordData.oldPassword}
              onChange={handlePasswordChange}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowOldPassword(!showOldPassword)}
                      edge="end"
                    >
                      {showOldPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              margin="dense"
              name="newPassword"
              label="New Password"
              type={showNewPassword ? "text" : "password"}
              fullWidth
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      edge="end"
                    >
                      {showNewPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              margin="dense"
              name="confirmPassword"
              label="Confirm New Password"
              type={showConfirmPassword ? "text" : "password"}
              fullWidth
              value={passwordData.confirmPassword}
              onChange={handlePasswordChange}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      edge="end"
                    >
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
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
                fontWeight:400,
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
      
      <IncompletePaymentTicket
        open={ticketDialogOpen}
        onClose={handleCloseTicketDialog}
        onSubmit={handleTicketSubmit}
        isLoading={isRaisingTicket}
      />
    </>
  );
};

export default UserNavBar;
