import React from "react";
import DynamicSidebar from "../common/DynamicSidebar";
import { SidebarConfig } from "../../types/navigation";

export interface SidebarMenuProps {
  selectedItem?: string;
  handleDashboardClick?: () => void;
  handleProfileClick?: () => void;
  handleMatchesClick?: () => void;
  handleInterestClick?: () => void;
  handleViewAllClick?: () => void;
  handleSearchClick?: () => void;
  handleOpenLogoutDialog?: () => void;
  userProfile?: any;
}

const userSidebarConfig: SidebarConfig = {
  brandTitle: "",
  homePath: "/user/userDashboard",
  items: [
    {
      id: "dashboard",
      title: "Dashboard",
      path: "/user/userDashboard",
      icon: "Dashboard",
    },
    {
      id: "profile",
      title: "My Profile",
      path: "/user/profile",
      icon: "Person",
    },
    {
      id: "matches",
      title: "My Matches",
      path: "/user/MyMatches",
      icon: "Favorite",
    },
    {
      id: "interest",
      title: "My Interest",
      path: "/user/myintrest",
      icon: "Favorite",
    },
    {
      id: "directory",
      title: "Member Directory",
      path: "/user/directory",
      icon: "People",
    },
    {
      id: "view-all",
      title: "View All",
      path: "/user/viewAll",
      icon: "People",
    },
    {
      id: "search",
      title: "Search",
      path: "/user/search",
      icon: "Search",
    },
    {
      id: "logout",
      title: "Logout",
      path: "",
      icon: "Logout",
    },
  ],
};

const SidebarMenu: React.FC<SidebarMenuProps> = ({
  handleDashboardClick,
  handleProfileClick,
  handleMatchesClick,
  handleInterestClick,
  handleViewAllClick,
  handleSearchClick,
  handleOpenLogoutDialog,
}) => {
  const handleItemClick = (item: any) => {
    switch (item.id) {
      case "dashboard":
        if (handleDashboardClick) handleDashboardClick();
        break;
      case "profile":
        if (handleProfileClick) handleProfileClick();
        break;
      case "matches":
        if (handleMatchesClick) handleMatchesClick();
        break;
      case "interest":
        if (handleInterestClick) handleInterestClick();
        break;
      case "directory":
        // Handled via path navigation in DynamicSidebar
        break;
      case "view-all":
        if (handleViewAllClick) handleViewAllClick();
        break;
      case "search":
        if (handleSearchClick) handleSearchClick();
        break;
      case "logout":
        if (handleOpenLogoutDialog) handleOpenLogoutDialog();
        break;
      default:
        break;
    }
  };

  return (
    <DynamicSidebar
      config={userSidebarConfig}
      onItemClick={handleItemClick}
      width="100%"
      variant="permanent"
    />
  );
};

export default SidebarMenu;
