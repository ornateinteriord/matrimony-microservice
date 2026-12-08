import React from "react";
import {
  Badge,
  Box,
  Button,
  Chip,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import {
  BookmarkBorder,
  Dashboard as DashboardIcon,
  ExploreOutlined,
  FavoriteRounded,
  HandshakeOutlined,
  LogoutRounded,
  PersonOutlineRounded,
  SearchRounded,
  WorkspacePremium,
} from "@mui/icons-material";
import { NavItemConfig, SidebarConfig } from "../../types/navigation";
import ProfileCompletionCard from "../common/ProfileCompletionCard";
import { resolveMembershipStatus } from "../../utils/membership";
import useStore from "../../store";
import TokenService from "../token/tokenService";
import { SANGAM_TOKENS } from "../../theme/theme";

export interface SidebarMenuProps {
  selectedItem?: string;
  handleDashboardClick?: () => void;
  handleProfileClick?: () => void;
  handleMatchesClick?: () => void;
  handleInterestClick?: () => void;
  handleSavedClick?: () => void;
  handleViewAllClick?: () => void;
  handleSearchClick?: () => void;
  handleOpenLogoutDialog?: () => void;
  onExplorePremium?: () => void;
  receivedInterestCount?: number;
  userProfile?: any;
}

export const createUserSidebarConfig = (_handlers?: {
  onDashboard?: () => void;
  onProfile?: () => void;
  onMatches?: () => void;
  onInterest?: () => void;
  onViewAll?: () => void;
  onSearch?: () => void;
  onLogout?: () => void;
}): SidebarConfig => ({
  brandTitle: "Girija Kalyana",
  homePath: "/user/userDashboard",
  items: [
    {
      id: "matches",
      title: "Discover Matches",
      path: "/user/MyMatches",
      icon: FavoriteRounded,
    },
    {
      id: "viewall",
      title: "Browse All",
      path: "/user/viewAll",
      icon: ExploreOutlined,
    },
    {
      id: "interest",
      title: "Interests",
      path: "/user/myintrest",
      icon: HandshakeOutlined,
    },
    {
      id: "saved",
      title: "Saved Profiles",
      path: "/user/saved",
      icon: BookmarkBorder,
    },
    {
      id: "search",
      title: "Search",
      path: "/user/search",
      icon: SearchRounded,
    },
    {
      id: "dashboard",
      title: "Home & Activity",
      path: "/user/userDashboard",
      icon: DashboardIcon,
    },
    {
      id: "profile",
      title: "My Bio-Data",
      path: "/user/profile",
      icon: PersonOutlineRounded,
    },
    {
      id: "logout",
      title: "Logout",
      path: "",
      icon: LogoutRounded,
    },
  ],
});

const SidebarMenu: React.FC<SidebarMenuProps> = ({
  selectedItem,
  handleDashboardClick,
  handleProfileClick,
  handleMatchesClick,
  handleInterestClick,
  handleSavedClick,
  handleViewAllClick,
  handleSearchClick,
  handleOpenLogoutDialog,
  onExplorePremium,
  receivedInterestCount = 0,
  userProfile,
}) => {
  const membership = resolveMembershipStatus(userProfile);
  const regKey = String(
    userProfile?.registration_no || TokenService.getRegistrationNo() || ""
  ).trim();
  const savedCount = useStore((s) =>
    regKey ? (s.shortlistedIdsByUser[regKey] || []).length : 0
  );
  const seenSavedCount = useStore((s) =>
    regKey ? s.seenShortlistCountByUser[regKey] ?? 0 : 0
  );
  const unseenSavedCount = Math.max(0, savedCount - seenSavedCount);

  const handlerMap: Record<string, (() => void) | undefined> = {
    "Home & Activity": handleDashboardClick,
    "My Bio-Data": handleProfileClick,
    "Discover Matches": handleMatchesClick,
    Interests: handleInterestClick,
    "Saved Profiles": handleSavedClick,
    "Browse All": handleViewAllClick,
    Search: handleSearchClick,
    Logout: handleOpenLogoutDialog,
  };

  // Preserve compatibility if legacy selectedItem labels are passed
  const normalizedSelected =
    selectedItem === "Dashboard"
      ? "Home & Activity"
      : selectedItem === "My Profile"
      ? "My Bio-Data"
      : selectedItem === "My Matches"
      ? "Discover Matches"
      : selectedItem === "My Interest"
      ? "Interests"
      : selectedItem === "View All"
      ? "Browse All"
      : selectedItem;

  const config = createUserSidebarConfig();

  const fullName =
    userProfile?.full_name ||
    userProfile?.fullname ||
    userProfile?.first_name ||
    "Member";

  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        height: "100%",
        overflowY: "auto",
        overscrollBehavior: "contain",
        backgroundColor: SANGAM_TOKENS.midnightInk,
        color: "#FFFFFF",
        display: "flex",
        flexDirection: "column",
        "&::-webkit-scrollbar": {
          width: "5px",
        },
        "&::-webkit-scrollbar-track": {
          background: "transparent",
        },
        "&::-webkit-scrollbar-thumb": {
          background: "rgba(212, 175, 55, 0.35)",
          borderRadius: "6px",
        },
      }}
    >
      <Box sx={{ px: 2, pt: 1.5, pb: 1, textAlign: "center" }}>
        <Typography
          variant="h6"
          sx={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "1.12rem",
            fontWeight: 700,
            color: "#FFFFFF",
            textTransform: "capitalize",
          }}
        >
          {fullName}
        </Typography>
        <Chip
          label={membership.displayTierLabel}
          size="small"
          sx={{
            mt: 0.75,
            fontSize: "0.72rem",
            backgroundColor: membership.isPaidActive
              ? SANGAM_TOKENS.champagneGold
              : "rgba(255, 255, 255, 0.12)",
            color: membership.isPaidActive ? SANGAM_TOKENS.inkPrimary : "#E2E8F0",
            fontWeight: 700,
            borderRadius: "8px",
          }}
        />
      </Box>

      {/* Mini Profile Strength Ring/Bar */}
      <ProfileCompletionCard userProfile={userProfile} variant="rail" />

      <List sx={{ pt: 0.25, flex: 1 }}>
        {config.items.map((item: NavItemConfig) => {
          const isSelected = normalizedSelected === item.title;
          const clickHandler = handlerMap[item.title];
          const IconComp = item.icon as React.ComponentType<{
            style?: React.CSSProperties;
          }>;

          return (
            <ListItem key={item.id} disablePadding sx={{ my: 0.25 }}>
              <ListItemButton
                onClick={clickHandler}
                sx={{
                  mx: 1.25,
                  borderRadius: "10px",
                  py: 0.72,
                  backgroundColor: isSelected
                    ? "rgba(212, 175, 55, 0.16)"
                    : "transparent",
                  borderLeft: isSelected
                    ? `3px solid ${SANGAM_TOKENS.champagneGold}`
                    : "3px solid transparent",
                  color: isSelected ? SANGAM_TOKENS.champagneGold : "#F8FAFC",
                  "&:hover": {
                    backgroundColor: "rgba(212, 175, 55, 0.1)",
                    color: SANGAM_TOKENS.champagneGold,
                  },
                  transition: "all 0.2s ease",
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 36,
                    color: isSelected
                      ? SANGAM_TOKENS.champagneGold
                      : "rgba(255, 255, 255, 0.8)",
                  }}
                >
                  {IconComp && <IconComp style={{ fontSize: "1.15rem" }} />}
                </ListItemIcon>
                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    fontSize: "0.92rem",
                    fontWeight: isSelected ? 700 : 500,
                  }}
                />
                {item.id === "interest" && receivedInterestCount > 0 && (
                  <Badge
                    badgeContent={receivedInterestCount}
                    color="error"
                    sx={{
                      mr: 1,
                      "& .MuiBadge-badge": {
                        backgroundColor: SANGAM_TOKENS.sindoorRose,
                        fontWeight: 700,
                      },
                    }}
                  />
                )}
                {item.id === "saved" && unseenSavedCount > 0 && (
                  <Badge
                    badgeContent={unseenSavedCount}
                    color="secondary"
                    sx={{
                      mr: 1,
                      "& .MuiBadge-badge": {
                        backgroundColor: SANGAM_TOKENS.champagneGold,
                        color: SANGAM_TOKENS.inkPrimary,
                        fontWeight: 700,
                      },
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Free User Explore Premium Rail Promo */}
      {membership.isFree && onExplorePremium && (
        <Box
          sx={{
            m: 1.25,
            mt: 0.75,
            p: 1.4,
            borderRadius: "14px",
            background: "linear-gradient(155deg, rgba(212, 175, 55, 0.18) 0%, rgba(180, 35, 60, 0.14) 100%)",
            border: "1px solid rgba(212, 175, 55, 0.35)",
            flexShrink: 0,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.45 }}>
            <WorkspacePremium sx={{ fontSize: 17, color: SANGAM_TOKENS.champagneGold }} />
            <Typography sx={{ fontSize: "0.82rem", fontWeight: 700, color: "#FFFFFF" }}>
              Explore Premium
            </Typography>
          </Box>
          <Typography sx={{ fontSize: "0.73rem", lineHeight: 1.35, color: "rgba(255,255,255,0.8)", mb: 1 }}>
            Send unlimited interests &amp; view verified contact details.
          </Typography>
          <Button
            variant="contained"
            fullWidth
            size="small"
            onClick={onExplorePremium}
            sx={{
              minHeight: 36,
              borderRadius: "8px",
              backgroundColor: SANGAM_TOKENS.champagneGold,
              color: SANGAM_TOKENS.inkPrimary,
              fontWeight: 700,
              fontSize: "0.78rem",
              "&:hover": { backgroundColor: "#C49B26" },
            }}
          >
            View Plans (From ₹999)
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default SidebarMenu;
