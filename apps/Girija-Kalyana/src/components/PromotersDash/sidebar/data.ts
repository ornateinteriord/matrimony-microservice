import { SidebarConfig } from '../../../types/navigation';

export const promoterSidebarConfig: SidebarConfig = {
  brandTitle: "Girija Kalyana Partner",
  homePath: "/PromotAdmin",
  items: [
    {
      id: "promoter-dashboard",
      title: "Overview",
      path: "/PromotAdmin",
      icon: "Dashboard",
    },
    {
      id: "promoter-refer",
      title: "Refer & Invite",
      path: "/PromotAdmin/refer",
      icon: "Share",
    },
    {
      id: "promoter-referrals",
      title: "My Referrals",
      path: "/PromotAdmin/my-referrals",
      icon: "Groups",
    },
    {
      id: "promoter-search",
      title: "Search Profiles",
      path: "/PromotAdmin/search-profiles",
      icon: "Search",
    },
    {
      id: "promoter-verify",
      title: "Photo Verification",
      path: "/PromotAdmin/image-verification",
      icon: "ImageSearch",
    },
    {
      id: "promoter-profile",
      title: "My Profile",
      path: "/PromotAdmin/profilepage",
      icon: "Person",
    },
    {
      id: "promoter-logout",
      title: "Sign Out",
      path: "",
      icon: "Logout",
    },
  ],
};

const sidebarData = {
  title: "Girija Kalyana Partner",
  menuItems: [
    {
      text: "Overview",
      icon: "Dashboard",
      path: "/PromotAdmin",
    },
    {
      text: "Refer & Invite",
      icon: "Share",
      path: "/PromotAdmin/refer",
    },
    {
      text: "My Referrals",
      icon: "Groups",
      path: "/PromotAdmin/my-referrals",
    },
    {
      text: "Search Profiles",
      icon: "Search",
      path: "/PromotAdmin/search-profiles",
    },
    {
      text: "Photo Verification",
      icon: "ImageSearch",
      path: "/PromotAdmin/image-verification",
    },
    {
      text: "My Profile",
      icon: "Person",
      path: "/PromotAdmin/profilepage",
    },
    {
      text: "Sign Out",
      icon: "Logout",
    },
  ],
};

export default sidebarData;
