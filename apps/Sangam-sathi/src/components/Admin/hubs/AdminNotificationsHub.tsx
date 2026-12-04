import React from "react";
import { Box } from "@mui/material";
import { useSearchParams } from "react-router-dom";
import { useAdminUnreadNotificationCount } from "../../api/Admin";
import AdminFolioHeader from "./AdminFolioHeader";
import AdminActivityAlerts from "./AdminActivityAlerts";
import NotificationData from "../notificationDta/NotificationData";

const TAB_ALIASES: Record<string, string> = {
  alerts: "alerts",
  announcements: "announcements",
  news: "announcements",
};

const AdminNotificationsHub: React.FC<{ defaultTab?: string }> = ({ defaultTab = "alerts" }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab") || defaultTab;
  const activeTab = TAB_ALIASES[rawTab] || "alerts";
  const { data: unreadCount = 0 } = useAdminUnreadNotificationCount();

  const handleTabChange = (nextTab: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", nextTab);
    setSearchParams(next, { replace: true });
  };

  return (
    <Box sx={{ width: "100%", maxWidth: "100%" }}>
      <AdminFolioHeader
        eyebrow="Operations Feed & Broadcasts"
        title="Notifications & Announcements"
        subtitle="Monitor real-time registration, payment, and photo verification alerts or publish portal announcements."
        activeTab={activeTab}
        onTabChange={handleTabChange}
        tabs={[
          { value: "alerts", label: "Activity Alerts", badgeCount: unreadCount },
          { value: "announcements", label: "Announcements" },
        ]}
      />

      {activeTab === "alerts" && <AdminActivityAlerts />}
      {activeTab === "announcements" && <NotificationData embedded />}
    </Box>
  );
};

export default AdminNotificationsHub;
