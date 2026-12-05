import React, { useState } from "react";
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Typography,
  Chip,
  Divider,
} from "@mui/material";
import {
  ExpandLess,
  ExpandMore,
  Dashboard as DashboardIcon,
  Person as PersonIcon,
  Share as ShareIcon,
  Search as SearchIcon,
  ManageSearch as ManageSearchIcon,
  ImageSearch as ImageSearchIcon,
  TrendingUp as TrendingUpIcon,
  Pending as PendingIcon,
  CheckCircle as CheckCircleIcon,
  TimerOff as TimerOffIcon,
  Groups as GroupsIcon,
  HowToReg as HowToRegIcon,
  SupportAgent as SupportAgentIcon,
  Autorenew as AutorenewIcon,
  AttachMoney as AttachMoneyIcon,
  AccountBalanceWallet as AccountBalanceWalletIcon,
  Favorite as FavoriteIcon,
  Logout as LogoutIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  Receipt as ReceiptIcon,
  Assessment as AssessmentIcon,
  Notifications as NotificationsIcon,
  LockReset as LockResetIcon,
  ChevronRight as ChevronRightIcon,
} from "@mui/icons-material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { NavItemConfig, SidebarConfig } from "../../types/navigation";

export interface DynamicSidebarProps {
  config: SidebarConfig;
  isOpen?: boolean;
  onClose?: () => void;
  variant?: "permanent" | "temporary" | "persistent";
  userRole?: string;
  activePath?: string;
  headerContent?: React.ReactNode;
  footerContent?: React.ReactNode;
  onItemClick?: (item: NavItemConfig) => void;
  width?: number | string;
}

// Icon mapper for string names to MUI icons
const ICON_MAP: Record<string, React.ReactElement> = {
  Dashboard: <DashboardIcon />,
  Person: <PersonIcon />,
  Share: <ShareIcon />,
  Search: <SearchIcon />,
  ManageSearch: <ManageSearchIcon />,
  ImageSearch: <ImageSearchIcon />,
  TrendingUp: <TrendingUpIcon />,
  Pending: <PendingIcon />,
  CheckCircle: <CheckCircleIcon />,
  TimerOff: <TimerOffIcon />,
  Groups: <GroupsIcon />,
  HowToReg: <HowToRegIcon />,
  SupportAgent: <SupportAgentIcon />,
  Autorenew: <AutorenewIcon />,
  AttachMoney: <AttachMoneyIcon />,
  AccountBalanceWallet: <AccountBalanceWalletIcon />,
  Favorite: <FavoriteIcon />,
  Logout: <LogoutIcon />,
  People: <PeopleIcon />,
  Settings: <SettingsIcon />,
  Receipt: <ReceiptIcon />,
  Assessment: <AssessmentIcon />,
  Notifications: <NotificationsIcon />,
  LockReset: <LockResetIcon />,
};

const renderIcon = (icon: NavItemConfig["icon"]) => {
  if (!icon) return <ChevronRightIcon />;
  if (typeof icon === "string") {
    return ICON_MAP[icon] || <ChevronRightIcon />;
  }
  const IconComp = icon as React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  return <IconComp />;
};

export const DynamicSidebar: React.FC<DynamicSidebarProps> = ({
  config,
  isOpen = true,
  onClose,
  variant = "permanent",
  userRole,
  activePath: customActivePath,
  headerContent,
  footerContent,
  onItemClick,
  width = 260,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({});

  const currentPath = customActivePath || location.pathname;

  const toggleSubmenu = (id: string) => {
    setOpenSubmenus((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleItemClick = (item: NavItemConfig) => {
    if (item.children && item.children.length > 0) {
      toggleSubmenu(item.id);
      return;
    }

    if (onItemClick) {
      onItemClick(item);
    }

    if (item.path) {
      navigate(item.path);
    }

    if (variant === "temporary" && onClose) {
      onClose();
    }
  };

  // Filter items by role if roles specified
  const filteredItems = config.items.filter((item) => {
    if (!item.roles || item.roles.length === 0) return true;
    if (!userRole) return true;
    return item.roles.includes(userRole);
  });

  const sidebarBody = (
    <Box
      sx={{
        width,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(180deg, #542030 0%, #722F43 100%)",
        color: "#ffffff",
        borderRight: "1px solid rgba(196, 154, 85, 0.25)",
      }}
    >
      {/* Brand Header - only displayed when brandTitle is provided */}
      {Boolean(config.brandTitle) && (
        <Box
          sx={{
            p: 2.5,
            background: "rgba(0, 0, 0, 0.14)",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(196, 154, 85, 0.28)",
          }}
        >
          <Link
            to={config.homePath}
            style={{ textDecoration: "none", color: "inherit", width: "100%" }}
          >
            <Typography
              variant="h6"
              sx={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 700,
                letterSpacing: "0.02em",
                color: "#FAF6F0",
              }}
            >
              {config.brandTitle}
            </Typography>
          </Link>
        </Box>
      )}

      {/* Optional Custom Header Content (e.g. user avatar/chip) */}
      {headerContent && (
        <Box sx={{ p: 2, borderBottom: "1px solid rgba(255, 255, 255, 0.12)" }}>
          {headerContent}
        </Box>
      )}

      {/* Navigation Items */}
      <Box sx={{ flex: 1, overflowY: "auto", py: 1 }}>
        <List disablePadding>
          {filteredItems.map((item) => {
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const isSubmenuOpen = Boolean(openSubmenus[item.id]);
            const isActive =
              currentPath === item.path ||
              (hasChildren &&
                item.children?.some((child) => child.path === currentPath));

            return (
              <React.Fragment key={item.id}>
                <ListItem disablePadding sx={{ px: 1.25, my: 0.35 }}>
                  <ListItemButton
                    onClick={() => handleItemClick(item)}
                    sx={{
                      borderRadius: "10px",
                      py: 1.15,
                      px: 1.8,
                      backgroundColor: isActive
                        ? "rgba(196, 154, 85, 0.2)"
                        : "transparent",
                      color: isActive ? "#FAF6F0" : "rgba(250, 246, 240, 0.88)",
                      borderLeft: isActive
                        ? "4px solid #D6B77B"
                        : "4px solid transparent",
                      boxShadow: isActive
                        ? "inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 2px 8px rgba(0, 0, 0, 0.15)"
                        : "none",
                      transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                      "&:hover": {
                        backgroundColor: isActive
                          ? "rgba(196, 154, 85, 0.28)"
                          : "rgba(255, 255, 255, 0.1)",
                        color: "#ffffff",
                        transform: "translateX(3px)",
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 38,
                        color: isActive ? "#D6B77B" : "rgba(250, 246, 240, 0.8)",
                        transition: "color 0.2s ease",
                      }}
                    >
                      {renderIcon(item.icon)}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.title}
                      primaryTypographyProps={{
                        fontSize: "0.93rem",
                        fontWeight: isActive ? 700 : 500,
                        color: isActive ? "#ffffff" : "rgba(255, 255, 255, 0.92)",
                        letterSpacing: "0.2px",
                      }}
                    />

                    {item.badge !== undefined && (
                      <Chip
                        label={item.badge}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: "0.75rem",
                          backgroundColor: "#D4AF37",
                          color: "#1F2937",
                          fontWeight: 700,
                          mr: 0.5,
                        }}
                      />
                    )}

                    {hasChildren &&
                      (isSubmenuOpen ? (
                        <ExpandLess sx={{ color: "rgba(255, 255, 255, 0.85)" }} />
                      ) : (
                        <ExpandMore sx={{ color: "rgba(255, 255, 255, 0.85)" }} />
                      ))}
                  </ListItemButton>
                </ListItem>

                {/* Submenu */}
                {hasChildren && (
                  <Collapse in={isSubmenuOpen} timeout="auto" unmountOnExit>
                    <List disablePadding sx={{ pl: 3, pr: 1 }}>
                      {item.children!.map((child) => {
                        const isChildActive = currentPath === child.path;
                        return (
                          <ListItem key={child.id} disablePadding sx={{ my: 0.2 }}>
                            <ListItemButton
                              onClick={() => handleItemClick(child)}
                              sx={{
                                borderRadius: "6px",
                                py: 0.75,
                                px: 1.5,
                                backgroundColor: isChildActive
                                  ? "rgba(255, 255, 255, 0.16)"
                                  : "transparent",
                                color: isChildActive ? "#ffffff" : "rgba(255, 255, 255, 0.85)",
                                "&:hover": {
                                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                                  color: "#ffffff",
                                },
                              }}
                            >
                              <ListItemIcon
                                sx={{
                                  minWidth: 28,
                                  color: isChildActive ? "#D4AF37" : "rgba(255, 255, 255, 0.85)",
                                }}
                              >
                                {renderIcon(child.icon)}
                              </ListItemIcon>
                              <ListItemText
                                primary={child.title}
                                primaryTypographyProps={{
                                  fontSize: "0.85rem",
                                  fontWeight: isChildActive ? 700 : 400,
                                  color: isChildActive ? "#ffffff" : "rgba(255, 255, 255, 0.85)",
                                }}
                              />
                              {child.badge !== undefined && (
                                <Chip
                                  label={child.badge}
                                  size="small"
                                  sx={{
                                    height: 18,
                                    fontSize: "0.7rem",
                                    backgroundColor: "#D97706",
                                    color: "#ffffff",
                                  }}
                                />
                              )}
                            </ListItemButton>
                          </ListItem>
                        );
                      })}
                    </List>
                  </Collapse>
                )}
              </React.Fragment>
            );
          })}
        </List>
      </Box>

      {/* Footer Content */}
      {footerContent && (
        <Box sx={{ p: 2, borderTop: "1px solid #f1f5f9" }}>
          {footerContent}
        </Box>
      )}
    </Box>
  );

  if (variant === "temporary") {
    return (
      <Drawer
        anchor="left"
        open={isOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        PaperProps={{
          sx: { border: "none" },
        }}
      >
        {sidebarBody}
      </Drawer>
    );
  }

  return (
    <Box component="nav" sx={{ width, flexShrink: 0 }}>
      {sidebarBody}
    </Box>
  );
};

export default DynamicSidebar;
