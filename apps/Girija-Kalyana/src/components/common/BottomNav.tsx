import React from "react";
import { BottomNavigation, BottomNavigationAction, Paper, Box } from "@mui/material";
import {
  Favorite,
  Search,
  Person,
  VolunteerActivism,
  Home,
  Handshake,
  WorkspacePremium,
  PersonAdd,
  Login as LoginIcon,
} from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hook/UseAuth";
import TokenService from "../token/tokenService";

export const BottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const role = TokenService.getRole()?.toLowerCase();
  const isMember = Boolean(isLoggedIn && role !== "admin" && role !== "promoter");
  const isUserArea = location.pathname.toLowerCase().startsWith("/user");
  const showAuthenticatedNav = Boolean(isMember && (isUserArea || location.pathname === "/"));

  if (
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/PromotAdmin")
  ) {
    return null;
  }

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
    <Box
      component="nav"
      aria-label="Mobile Bottom Navigation"
      sx={{
        display: { xs: "block", md: "none" },
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1300,
      }}
    >
      <Paper
        elevation={8}
        sx={{
          borderTop: "1.5px solid rgba(196, 154, 85, 0.45)",
          borderRadius: "18px 18px 0 0",
          background: "rgba(255, 255, 255, 0.97)",
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          boxShadow: "0 -6px 24px rgba(41, 35, 35, 0.08)",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
          overflow: "hidden",
        }}
      >
        {showAuthenticatedNav ? (
          <BottomNavigation showLabels value={activeTab} sx={navStyles}>
            <BottomNavigationAction
              label="Home"
              icon={<Home fontSize="small" />}
              onClick={() => navigate("/user/userDashboard")}
            />
            <BottomNavigationAction
              label="Search"
              icon={<Search fontSize="small" />}
              onClick={() => navigate("/user/viewAll")}
            />
            <BottomNavigationAction
              label="Matches"
              icon={<Favorite fontSize="small" />}
              onClick={() => navigate("/user/MyMatches")}
            />
            <BottomNavigationAction
              label="Interests"
              icon={<VolunteerActivism fontSize="small" />}
              onClick={() => navigate("/user/myintrest")}
            />
            <BottomNavigationAction
              label="Account"
              icon={<Person fontSize="small" />}
              onClick={() => navigate("/user/profile")}
            />
          </BottomNavigation>
        ) : (
          <BottomNavigation showLabels value={activeTab} sx={navStyles}>
            <BottomNavigationAction
              label="Home"
              icon={<Home fontSize="small" />}
              onClick={() => navigate("/")}
            />
            <BottomNavigationAction
              label="Services"
              icon={<Handshake fontSize="small" />}
              onClick={() => navigate("/service")}
            />
            <BottomNavigationAction
              label="Plans"
              icon={<WorkspacePremium fontSize="small" />}
              onClick={() => navigate("/membership")}
            />
            <BottomNavigationAction
              label="Register"
              icon={<PersonAdd fontSize="small" />}
              onClick={() => navigate("/register")}
            />
            {isLoggedIn ? (
              <BottomNavigationAction
                label="Portal"
                icon={<Person fontSize="small" />}
                onClick={() =>
                  navigate(
                    role === "admin"
                      ? "/admin/dashboard"
                      : role === "promoter"
                      ? "/PromotAdmin"
                      : "/user/userDashboard"
                  )
                }
              />
            ) : (
              <BottomNavigationAction
                label="Login"
                icon={<LoginIcon fontSize="small" />}
                onClick={() => {
                  if (location.pathname !== "/") {
                    navigate("/");
                  }
                  setTimeout(() => {
                    window.dispatchEvent(new CustomEvent("open-login-dialog"));
                  }, 100);
                }}
              />
            )}
          </BottomNavigation>
        )}
      </Paper>
    </Box>
  );
};

export default BottomNav;
