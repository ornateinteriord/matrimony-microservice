import React from "react";
import { Badge, BottomNavigation, BottomNavigationAction, Paper } from "@mui/material";
import {
  ExploreOutlined,
  FavoriteRounded,
  HandshakeOutlined,
  PersonOutlineRounded,
  SearchRounded,
} from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";
import TokenService from "../token/tokenService";
import { useInterestCountsQuery } from "../api/User";
import { SANGAM_TOKENS } from "../../theme/theme";

export interface BottomNavDestination {
  label: string;
  value: string;
  path: string;
  icon: React.ReactElement;
}

export const defaultBottomNavDestinations: BottomNavDestination[] = [
  { label: "Discover", value: "discover", path: "/user/MyMatches", icon: <FavoriteRounded /> },
  { label: "Browse", value: "browse", path: "/user/viewAll", icon: <ExploreOutlined /> },
  { label: "Interests", value: "interests", path: "/user/myintrest", icon: <HandshakeOutlined /> },
  { label: "Search", value: "search", path: "/user/search", icon: <SearchRounded /> },
  { label: "Bio-Data", value: "profile", path: "/user/profile", icon: <PersonOutlineRounded /> },
];

export const BottomNav: React.FC<{ destinations?: BottomNavDestination[] }> = ({
  destinations = defaultBottomNavDestinations,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const regNo = TokenService.getRegistrationNo();
  const { data: counts } = useInterestCountsQuery(regNo);
  const receivedCount = counts?.received || 0;

  const activeDest = destinations.find((d) =>
    location.pathname.toLowerCase().includes(d.path.toLowerCase())
  );
  const activeValue = activeDest ? activeDest.value : "";

  const getActiveTab = () => {
    const p = location.pathname.toLowerCase();
    if (showAuthenticatedNav) {
      if (p.includes("userdashboard") || p === "/") return 0;
      if (p.includes("viewall") || p.includes("search") || p.includes("directory")) return 1;
      if (p.includes("mymatches")) return 2;
      if (p.includes("myintrest") || p.includes("myinterest")) return 3;
      if (p.includes("profile")) return 4;
      return 0;
    }
    if (p === "/" || p === "") return 0;
    if (p.includes("service")) return 1;
    if (p.includes("membership")) return 2;
    if (p.includes("register")) return 3;
    return 0;
  };

  const activeTab = getActiveTab();

  const navStyles = {
    height: 62,
    backgroundColor: "transparent",
    "& .MuiBottomNavigationAction-root": {
      minWidth: 44,
      minHeight: 48,
      padding: "6px 2px",
      color: "#77716E",
      transition: "color 0.2s ease, transform 0.2s ease",
      "& .MuiBottomNavigationAction-label": {
        fontSize: "0.68rem",
        fontWeight: 600,
        marginTop: "2px",
        whiteSpace: "nowrap",
      },
      "&.Mui-selected": {
        color: "#722F43",
        "& .MuiBottomNavigationAction-label": {
          fontSize: "0.7rem",
          fontWeight: 700,
        },
        "& .MuiSvgIcon-root": {
          color: "#722F43",
          transform: "scale(1.1)",
        },
      },
    },
  };

  return (
    <Paper
      elevation={0}
      component="nav"
      aria-label="Mobile primary navigation"
      sx={{
        display: { xs: "flex", md: "none" },
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1200,
        backgroundColor: SANGAM_TOKENS.card,
        borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
        boxShadow: "0 -4px 20px rgba(136, 19, 55, 0.08)",
        borderRadius: 0,
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      <BottomNavigation
        showLabels
        value={activeValue}
        onChange={(_, newValue) => {
          const dest = destinations.find((d) => d.value === newValue);
          if (dest) {
            navigate(dest.path);
          }
        }}
        sx={{
          width: "100%",
          backgroundColor: "transparent",
          height: "68px",
          "& .MuiBottomNavigationAction-root": {
            color: SANGAM_TOKENS.inkMuted,
            minWidth: 0,
            padding: "6px 2px",
            gap: "2px",
            "& .MuiSvgIcon-root": {
              fontSize: "1.35rem",
              padding: "3px 12px",
              borderRadius: "14px",
              transition: "background-color 0.2s ease, color 0.2s ease",
              boxSizing: "content-box",
            },
            "&.Mui-selected": {
              color: SANGAM_TOKENS.sindoorRose,
              "& .MuiSvgIcon-root": {
                backgroundColor: SANGAM_TOKENS.sindoorTint,
                color: SANGAM_TOKENS.sindoorRose,
              },
            },
            "& .MuiBottomNavigationAction-label": {
              fontSize: "0.7rem",
              fontWeight: 600,
              marginTop: "2px",
              "&.Mui-selected": {
                fontSize: "0.72rem",
                fontWeight: 700,
              },
            },
          },
        }}
      >
        {destinations.map((dest) => {
          const iconWithBadge =
            dest.value === "interests" && receivedCount > 0 ? (
              <Badge
                badgeContent={receivedCount > 99 ? "99+" : receivedCount}
                color="error"
                sx={{
                  "& .MuiBadge-badge": {
                    fontSize: "0.65rem",
                    height: 17,
                    minWidth: 17,
                    backgroundColor: SANGAM_TOKENS.sindoorRose,
                  },
                }}
              >
                {dest.icon}
              </Badge>
            ) : (
              dest.icon
            );

          return (
            <BottomNavigationAction
              key={dest.value}
              label={dest.label}
              value={dest.value}
              icon={iconWithBadge}
            />
          );
        })}
      </BottomNavigation>
    </Paper>
  );
};

export default BottomNav;
