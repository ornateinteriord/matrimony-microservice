import React, { useMemo, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Popover,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import {
  DashboardOutlined,
  DoneAll,
  GroupOutlined,
  HandshakeOutlined,
  LogoutOutlined,
  Menu as MenuIcon,
  NotificationsNoneOutlined,
  PersonOutline,
  ReceiptLongOutlined,
  SupportAgentOutlined,
} from "@mui/icons-material";
import "./AdminDashboard.css";
import { SANGAM_TOKENS } from "../../theme/theme";
import TokenService from "../token/tokenService";
import { getRelativeTime } from "../../utils/common/date";
import {
  AdminNotificationItem,
  useAdminNotifications,
  useAdminUnreadNotificationCount,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
} from "../api/Admin";

const DRAWER_WIDTH = 260;

interface AdminNavHub {
  id: string;
  label: string;
  path: string;
  icon: React.ReactNode;
  matchPrefixes: string[];
}

const ADMIN_HUBS: AdminNavHub[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    path: "/admin/dashboard",
    icon: <DashboardOutlined />,
    matchPrefixes: ["/admin/dashboard", "/admin"],
  },
  {
    id: "users",
    label: "Users",
    path: "/admin/user-table",
    icon: <GroupOutlined />,
    matchPrefixes: [
      "/admin/user-table",
      "/admin/userData",
      "/admin/renewals",
      "/admin/resetpass",
      "/admin/imageverify",
    ],
  },
  {
    id: "assistance",
    label: "Assistance",
    path: "/admin/pendingdata",
    icon: <SupportAgentOutlined />,
    matchPrefixes: ["/admin/pendingdata", "/admin/successdata"],
  },
  {
    id: "promoters",
    label: "Promoters",
    path: "/admin/promoters",
    icon: <HandshakeOutlined />,
    matchPrefixes: [
      "/admin/promoters",
      "/admin/promotersusers",
      "/admin/paytopromoters",
      "/admin/promoterearn",
    ],
  },
  {
    id: "receipts",
    label: "Receipts & Reports",
    path: "/admin/onlinetransaction",
    icon: <ReceiptLongOutlined />,
    matchPrefixes: [
      "/admin/onlinetransaction",
      "/admin/assistance",
      "/admin/userreports",
    ],
  },
  {
    id: "notifications",
    label: "Notifications",
    path: "/admin/notification",
    icon: <NotificationsNoneOutlined />,
    matchPrefixes: ["/admin/notification"],
  },
];

const AdminDashboard: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuAnchor, setAccountMenuAnchor] = useState<null | HTMLElement>(null);
  const [bellAnchor, setBellAnchor] = useState<null | HTMLElement>(null);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const decodedToken = useMemo(() => TokenService.decodeToken() || {}, []);
  const adminDisplayName =
    [decodedToken?.first_name, decodedToken?.last_name].filter(Boolean).join(" ").trim() ||
    decodedToken?.name ||
    decodedToken?.username ||
    "Administrator";
  const adminEmail = decodedToken?.email_id || decodedToken?.email || decodedToken?.username || "—";
  const adminRole = decodedToken?.user_role || "Admin";
  const adminInitials = adminDisplayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0]?.toUpperCase())
    .join("") || "AD";

  const bellOpen = Boolean(bellAnchor);
  const { data: unreadCount = 0 } = useAdminUnreadNotificationCount();
  const { data: bellFeed } = useAdminNotifications(
    { page: 0, pageSize: 8 },
    bellOpen
  );
  const { mutate: markRead } = useMarkNotificationRead();
  const { mutate: markAllRead, isPending: isMarkingAll } = useMarkAllNotificationsRead();

  const isHubActive = (hub: AdminNavHub) => {
    const current = location.pathname;
    if (hub.id === "dashboard") {
      return current === "/admin" || current === "/admin/" || current.startsWith("/admin/dashboard");
    }
    return hub.matchPrefixes.some((prefix) => current === prefix || current.startsWith(`${prefix}/`));
  };

  const handleConfirmLogout = () => {
    TokenService.removeToken();
    window.dispatchEvent(new Event("storage"));
    setLogoutDialogOpen(false);
    navigate("/", { replace: true });
  };

  const handleOpenNotification = (item: AdminNotificationItem) => {
    if (!item.is_read) {
      markRead(item._id);
    }
    setBellAnchor(null);
    if (item.action_route) {
      navigate(item.action_route);
    } else {
      navigate("/admin/notification?tab=alerts");
    }
  };

  const recentAlerts: AdminNotificationItem[] = bellFeed?.notifications || [];

  const drawerContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        backgroundColor: SANGAM_TOKENS.midnightInk,
        color: "#F8FAFC",
      }}
    >
      <Box
        sx={{
          px: 2.25,
          py: 1.5,
          borderBottom: "1px solid rgba(212, 175, 55, 0.22)",
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: SANGAM_TOKENS.champagneGold,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            fontSize: "0.7rem",
          }}
        >
          Admin Navigation
        </Typography>
      </Box>

      <List sx={{ px: 1.25, py: 2, flex: 1 }}>
        {ADMIN_HUBS.map((hub) => {
          const active = isHubActive(hub);
          return (
            <ListItem key={hub.id} disablePadding sx={{ mb: 0.6 }}>
              <ListItemButton
                component={Link}
                to={hub.path}
                onClick={() => setMobileOpen(false)}
                sx={{
                  minHeight: 46,
                  borderRadius: "10px",
                  px: 1.5,
                  borderLeft: active
                    ? `3px solid ${SANGAM_TOKENS.champagneGold}`
                    : "3px solid transparent",
                  backgroundColor: active ? "rgba(212, 175, 55, 0.16)" : "transparent",
                  color: active ? "#FFFFFF" : "rgba(248, 250, 252, 0.78)",
                  "&:hover": {
                    backgroundColor: "rgba(255, 255, 255, 0.08)",
                    color: "#FFFFFF",
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 38,
                    color: active ? SANGAM_TOKENS.champagneGold : "rgba(248, 250, 252, 0.7)",
                  }}
                >
                  {hub.icon}
                </ListItemIcon>
                <ListItemText
                  primary={hub.label}
                  primaryTypographyProps={{
                    fontFamily: "'Outfit', sans-serif",
                    fontWeight: active ? 700 : 500,
                    fontSize: "0.94rem",
                  }}
                />
                {hub.id === "notifications" && unreadCount > 0 && (
                  <Chip
                    size="small"
                    label={unreadCount > 99 ? "99+" : unreadCount}
                    sx={{
                      height: 20,
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      backgroundColor: SANGAM_TOKENS.sindoorRose,
                      color: "#FFFFFF",
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Box
        sx={{
          p: 1.5,
          pb: "calc(12px + env(safe-area-inset-bottom, 0px))",
          borderTop: "1px solid rgba(255, 255, 255, 0.12)",
        }}
      >
        <Button
          fullWidth
          variant="outlined"
          startIcon={<LogoutOutlined />}
          onClick={() => {
            setMobileOpen(false);
            setLogoutDialogOpen(true);
          }}
          sx={{
            minHeight: 42,
            borderRadius: "10px",
            textTransform: "none",
            fontWeight: 600,
            color: "#FFFFFF",
            borderColor: "rgba(255, 255, 255, 0.28)",
            "&:hover": {
              borderColor: SANGAM_TOKENS.champagneGold,
              backgroundColor: "rgba(212, 175, 55, 0.12)",
            },
          }}
        >
          Sign Out
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100dvh",
        backgroundColor: SANGAM_TOKENS.parchment,
        overflowX: "clip",
      }}
    >
      {/* Edge-to-Edge Midnight Imperial Top AppBar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: SANGAM_TOKENS.midnightInk,
          borderRadius: 0,
          borderBottom: "1px solid rgba(212, 175, 55, 0.28)",
          paddingTop: "env(safe-area-inset-top, 0px)",
          width: "100%",
        }}
      >
        <Toolbar
          sx={{
            minHeight: { xs: 58, md: 64 },
            px: { xs: 1.5, sm: 2.5 },
            justifyContent: "space-between",
            gap: 1.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
            <IconButton
              color="inherit"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              sx={{
                display: { xs: "inline-flex", md: "none" },
                minWidth: 44,
                minHeight: 44,
                borderRadius: "10px",
              }}
            >
              <MenuIcon />
            </IconButton>

            <Link
              to="/admin/dashboard"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <Box
                component="img"
                src="/girija-logo.png"
                alt="Girija Kalyana"
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: "8px",
                  objectFit: "cover",
                  border: "1px solid rgba(212, 175, 55, 0.55)",
                  flexShrink: 0,
                }}
              />
              <Typography
                variant="h6"
                noWrap
                sx={{
                  fontFamily: "'Outfit', sans-serif",
                  fontWeight: 700,
                  color: "#FFFFFF",
                  fontSize: { xs: "1.05rem", sm: "1.2rem" },
                }}
              >
                Girija Kalyana Desk
              </Typography>
            </Link>

            <Chip
              size="small"
              label="Admin"
              sx={{
                display: { xs: "none", sm: "inline-flex" },
                height: 22,
                fontSize: "0.7rem",
                fontWeight: 700,
                backgroundColor: "rgba(212, 175, 55, 0.18)",
                color: SANGAM_TOKENS.champagneGold,
                border: "1px solid rgba(212, 175, 55, 0.45)",
              }}
            />
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton
              color="inherit"
              aria-label="Notifications"
              onClick={(e) => setBellAnchor(e.currentTarget)}
              sx={{
                minWidth: 44,
                minHeight: 44,
                borderRadius: "10px",
                "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.08)" },
              }}
            >
              <Badge
                badgeContent={unreadCount}
                color="error"
                max={99}
                sx={{
                  "& .MuiBadge-badge": {
                    backgroundColor: SANGAM_TOKENS.sindoorRose,
                    fontWeight: 700,
                  },
                }}
              >
                <NotificationsNoneOutlined />
              </Badge>
            </IconButton>

            <Button
              onClick={(e) => setAccountMenuAnchor(e.currentTarget)}
              sx={{
                color: "#FFFFFF",
                textTransform: "none",
                borderRadius: "10px",
                px: { xs: 0.75, sm: 1.25 },
                minHeight: 44,
                gap: 1,
                "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.08)" },
              }}
            >
              <Avatar
                sx={{
                  width: 34,
                  height: 34,
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  backgroundColor: SANGAM_TOKENS.champagneGold,
                  color: SANGAM_TOKENS.midnightInk,
                }}
              >
                {adminInitials}
              </Avatar>
              <Typography
                noWrap
                sx={{
                  display: { xs: "none", sm: "block" },
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  maxWidth: 150,
                }}
              >
                {adminDisplayName}
              </Typography>
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Notification Bell Popover */}
      <Popover
        open={bellOpen}
        anchorEl={bellAnchor}
        onClose={() => setBellAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{
          sx: {
            mt: 1,
            width: { xs: "92vw", sm: 380 },
            maxWidth: "95vw",
            borderRadius: "14px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            boxShadow: "0 16px 40px rgba(136, 19, 55, 0.18)",
            overflow: "hidden",
          },
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.5,
            backgroundColor: SANGAM_TOKENS.sandSoft,
            borderBottom: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography
            sx={{
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 700,
              color: SANGAM_TOKENS.midnightInk,
              fontSize: "1.05rem",
            }}
          >
            Activity Alerts ({unreadCount})
          </Typography>
          {unreadCount > 0 && (
            <Button
              size="small"
              startIcon={<DoneAll sx={{ fontSize: 16 }} />}
              disabled={isMarkingAll}
              onClick={() => markAllRead()}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                fontSize: "0.78rem",
                color: SANGAM_TOKENS.midnightInk,
              }}
            >
              Mark all read
            </Button>
          )}
        </Box>

        <Box sx={{ maxHeight: 360, overflowY: "auto" }}>
          {recentAlerts.length === 0 ? (
            <Box sx={{ p: 3, textAlign: "center" }}>
              <Typography variant="body2" sx={{ color: SANGAM_TOKENS.inkMuted }}>
                No activity notifications yet.
              </Typography>
            </Box>
          ) : (
            <Stack divider={<Divider sx={{ borderColor: SANGAM_TOKENS.sandBorder }} />}>
              {recentAlerts.map((item) => (
                <Box
                  key={item._id}
                  onClick={() => handleOpenNotification(item)}
                  sx={{
                    px: 2,
                    py: 1.35,
                    cursor: "pointer",
                    backgroundColor: item.is_read ? SANGAM_TOKENS.card : "#FFFCF5",
                    "&:hover": { backgroundColor: SANGAM_TOKENS.parchment },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {!item.is_read && (
                      <Box
                        sx={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          backgroundColor: SANGAM_TOKENS.sindoorRose,
                          flexShrink: 0,
                        }}
                      />
                    )}
                    <Typography
                      sx={{
                        fontWeight: item.is_read ? 600 : 700,
                        fontSize: "0.86rem",
                        color: SANGAM_TOKENS.midnightInk,
                        flex: 1,
                      }}
                    >
                      {item.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: SANGAM_TOKENS.inkMuted, flexShrink: 0 }}>
                      {item.createdAt ? getRelativeTime(item.createdAt) : "Now"}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      color: SANGAM_TOKENS.inkMuted,
                      fontSize: "0.8rem",
                      mt: 0.25,
                    }}
                  >
                    {item.message}
                  </Typography>
                </Box>
              ))}
            </Stack>
          )}
        </Box>

        <Box
          sx={{
            p: 1.25,
            borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            backgroundColor: SANGAM_TOKENS.parchment,
          }}
        >
          <Button
            fullWidth
            size="small"
            onClick={() => {
              setBellAnchor(null);
              navigate("/admin/notification?tab=alerts");
            }}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              color: SANGAM_TOKENS.midnightInk,
            }}
          >
            View All Activity Alerts
          </Button>
        </Box>
      </Popover>

      {/* Account Dropdown Menu */}
      <Menu
        anchorEl={accountMenuAnchor}
        open={Boolean(accountMenuAnchor)}
        onClose={() => setAccountMenuAnchor(null)}
        PaperProps={{
          sx: {
            borderRadius: "12px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            minWidth: 190,
          },
        }}
      >
        <MenuItem
          onClick={() => {
            setAccountMenuAnchor(null);
            setProfileDialogOpen(true);
          }}
        >
          <ListItemIcon>
            <PersonOutline fontSize="small" />
          </ListItemIcon>
          Account Details
        </MenuItem>
        <MenuItem
          onClick={() => {
            setAccountMenuAnchor(null);
            navigate("/admin/notification?tab=alerts");
          }}
        >
          <ListItemIcon>
            <NotificationsNoneOutlined fontSize="small" />
          </ListItemIcon>
          Activity Alerts
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            setAccountMenuAnchor(null);
            setLogoutDialogOpen(true);
          }}
          sx={{ color: SANGAM_TOKENS.sindoorRose, fontWeight: 600 }}
        >
          <ListItemIcon sx={{ color: SANGAM_TOKENS.sindoorRose }}>
            <LogoutOutlined fontSize="small" />
          </ListItemIcon>
          Sign Out
        </MenuItem>
      </Menu>

      {/* Responsive Navigation Drawer */}
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: DRAWER_WIDTH,
              borderRight: "1px solid rgba(212, 175, 55, 0.25)",
            },
          }}
        >
          <Toolbar sx={{ minHeight: { xs: 58, md: 64 } }} />
          {drawerContent}
        </Drawer>

        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: DRAWER_WIDTH,
              borderRight: "1px solid rgba(212, 175, 55, 0.25)",
            },
          }}
        >
          <Toolbar sx={{ minHeight: 64 }} />
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main Workspace */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          width: { xs: "100%", md: `calc(100% - ${DRAWER_WIDTH}px)` },
          pt: "calc(64px + env(safe-area-inset-top, 0px))",
          px: { xs: 1.5, sm: 2.5, md: 3.5 },
          pb: 4,
          overflowX: "clip",
        }}
      >
        <Box sx={{ mt: 2 }}>
          <Outlet />
        </Box>
      </Box>

      {/* Decoded Admin Identity Dialog */}
      <Dialog
        open={profileDialogOpen}
        onClose={() => setProfileDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "16px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 700,
            color: SANGAM_TOKENS.midnightInk,
          }}
        >
          Admin Session Details
        </DialogTitle>
        <DialogContent dividers sx={{ borderColor: SANGAM_TOKENS.sandBorder }}>
          <Stack spacing={1.75} alignItems="center" textAlign="center" py={1}>
            <Avatar
              sx={{
                width: 68,
                height: 68,
                fontSize: "1.4rem",
                fontWeight: 700,
                backgroundColor: SANGAM_TOKENS.midnightInk,
                color: SANGAM_TOKENS.champagneGold,
                border: `2px solid ${SANGAM_TOKENS.champagneGold}`,
              }}
            >
              {adminInitials}
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: SANGAM_TOKENS.midnightInk }}>
                {adminDisplayName}
              </Typography>
              <Typography variant="body2" sx={{ color: SANGAM_TOKENS.inkMuted }}>
                {adminEmail}
              </Typography>
              <Chip
                size="small"
                label={adminRole}
                sx={{
                  mt: 1,
                  fontWeight: 700,
                  backgroundColor: SANGAM_TOKENS.champagneSoft,
                  color: SANGAM_TOKENS.champagneText,
                  border: `1px solid ${SANGAM_TOKENS.champagneGold}`,
                }}
              />
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setProfileDialogOpen(false)}
            variant="contained"
            sx={{
              backgroundColor: SANGAM_TOKENS.midnightInk,
              textTransform: "none",
              fontWeight: 700,
              borderRadius: "10px",
              "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Sign Out Confirmation */}
      <Dialog
        open={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "16px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 700,
            color: SANGAM_TOKENS.midnightInk,
          }}
        >
          Confirm Sign Out
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: SANGAM_TOKENS.inkMuted }}>
            Are you sure you want to sign out of the Girija Kalyana Admin Desk?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setLogoutDialogOpen(false)}
            variant="outlined"
            sx={{
              borderColor: SANGAM_TOKENS.sandBorder,
              color: SANGAM_TOKENS.inkPrimary,
              textTransform: "none",
              fontWeight: 600,
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmLogout}
            variant="contained"
            sx={{
              backgroundColor: SANGAM_TOKENS.sindoorRose,
              textTransform: "none",
              fontWeight: 700,
              "&:hover": { backgroundColor: SANGAM_TOKENS.sindoorHover },
            }}
          >
            Sign Out
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminDashboard;
