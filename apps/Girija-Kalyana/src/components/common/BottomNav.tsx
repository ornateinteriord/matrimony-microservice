import React from "react";
import { BottomNavigation, BottomNavigationAction, Paper, Box } from "@mui/material";
import {
  Favorite,
  Search,
  People,
  Person,
  VolunteerActivism,
  Home,
  Handshake,
  Info,
  ContactMail,
  Login as LoginIcon,
} from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hook/UseAuth";

export const BottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const isUserArea = location.pathname.toLowerCase().startsWith("/user");
  const showAuthenticatedNav = Boolean(isLoggedIn && isUserArea);

  // Determine active tab depending on whether user is in the authenticated member area or public area
  const getActiveTab = () => {
    const p = location.pathname.toLowerCase();
    if (!showAuthenticatedNav) {
      if (p === "/" || p === "") return 0;
      if (p.includes("service")) return 1;
      if (p.includes("about")) return 2;
      if (p.includes("contact")) return 3;
      if (p.includes("register") || p.includes("membership") || p.includes("test-plan")) return 4;
      return 0;
    } else {
      if (p.includes("mymatches") || p.includes("userdashboard")) return 0;
      if (p.includes("myintrest") || p.includes("myinterest")) return 1;
      if (p.includes("search")) return 2;
      if (p.includes("viewall") || p.includes("directory")) return 3;
      if (p.includes("profile")) return 4;
      return 0;
    }
  };

  const activeTab = getActiveTab();

  // Don't show bottom nav inside admin or promoter routes
  if (
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/PromotAdmin")
  ) {
    return null;
  }

  return (
    <Box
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
        elevation={10}
        sx={{
          borderTop: "1.5px solid rgba(212, 175, 55, 0.35)",
          borderRadius: "20px 20px 0 0",
          background: "rgba(255, 255, 255, 0.98)",
          backdropFilter: "blur(20px)",
          boxShadow: "0 -4px 24px rgba(0, 0, 0, 0.09)",
          overflow: "hidden",
        }}
      >
        {showAuthenticatedNav ? (
          /* Authenticated Dashboard / Member Area Bottom Navigation */
          <BottomNavigation
            showLabels
            value={activeTab}
            sx={{
              height: 64,
              backgroundColor: "transparent",
              "& .MuiBottomNavigationAction-root": {
                minWidth: "auto",
                padding: "6px 0",
                color: "#64748B",
                transition: "all 0.2s ease",
                "&.Mui-selected": {
                  color: "#800000",
                  fontWeight: 700,
                  "& .MuiSvgIcon-root": {
                    transform: "scale(1.15)",
                    color: "#800000",
                  },
                },
              },
            }}
          >
            <BottomNavigationAction
              label="Matches"
              icon={<Favorite />}
              onClick={() => navigate("/user/MyMatches")}
            />
            <BottomNavigationAction
              label="Interests"
              icon={<VolunteerActivism />}
              onClick={() => navigate("/user/myintrest")}
            />
            <BottomNavigationAction
              label="Search"
              icon={<Search />}
              onClick={() => navigate("/user/search")}
            />
            <BottomNavigationAction
              label="View All"
              icon={<People />}
              onClick={() => navigate("/user/viewAll")}
            />
            <BottomNavigationAction
              label="Profile"
              icon={<Person />}
              onClick={() => navigate("/user/profile")}
            />
          </BottomNavigation>
        ) : (
          /* Public / Before-Login Website Bottom Navigation */
          <BottomNavigation
            showLabels
            value={activeTab}
            sx={{
              height: 64,
              backgroundColor: "transparent",
              "& .MuiBottomNavigationAction-root": {
                minWidth: "auto",
                padding: "6px 0",
                color: "#64748B",
                transition: "all 0.2s ease",
                "&.Mui-selected": {
                  color: "#800000",
                  fontWeight: 700,
                  "& .MuiSvgIcon-root": {
                    transform: "scale(1.15)",
                    color: "#800000",
                  },
                },
              },
            }}
          >
            <BottomNavigationAction
              label="Home"
              icon={<Home />}
              onClick={() => navigate("/")}
            />
            <BottomNavigationAction
              label="Services"
              icon={<Handshake />}
              onClick={() => navigate("/service")}
            />
            <BottomNavigationAction
              label="About Us"
              icon={<Info />}
              onClick={() => navigate("/about")}
            />
            <BottomNavigationAction
              label="Contact"
              icon={<ContactMail />}
              onClick={() => navigate("/contact")}
            />
            {isLoggedIn ? (
              <BottomNavigationAction
                label="Dashboard"
                icon={<Person />}
                onClick={() => navigate("/user/userDashboard")}
              />
            ) : (
              <BottomNavigationAction
                label="Login"
                icon={
                  <Box
                    sx={{
                      backgroundColor: "rgba(128, 0, 0, 0.08)",
                      borderRadius: "50%",
                      p: 0.5,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "1.5px solid #D4AF37",
                      transition: "transform 0.2s ease",
                    }}
                  >
                    <LoginIcon sx={{ fontSize: 18, color: "#800000" }} />
                  </Box>
                }
                onClick={() => {
                  if (location.pathname !== "/") {
                    navigate("/");
                  }
                  setTimeout(() => {
                    window.dispatchEvent(new CustomEvent("open-login-dialog"));
                  }, 80);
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
