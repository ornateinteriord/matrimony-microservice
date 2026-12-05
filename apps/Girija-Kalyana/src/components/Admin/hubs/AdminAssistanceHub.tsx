import React from "react";
import { Box } from "@mui/material";
import { useSearchParams } from "react-router-dom";
import AdminFolioHeader from "./AdminFolioHeader";
import PendingData from "../pendinData/PendingData";
import SuccessData from "../successData/SuccessData";

const TAB_ALIASES: Record<string, string> = {
  pending: "pending",
  completed: "completed",
  success: "completed",
};

const AdminAssistanceHub: React.FC<{ defaultTab?: string }> = ({ defaultTab = "pending" }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab") || defaultTab;
  const activeTab = TAB_ALIASES[rawTab] || "pending";

  const handleTabChange = (nextTab: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", nextTab);
    setSearchParams(next, { replace: true });
  };

  return (
    <Box sx={{ width: "100%", maxWidth: "100%" }}>
      <AdminFolioHeader
        eyebrow="Concierge Operations"
        title="Assistance Requests"
        subtitle="Track members awaiting assisted matchmaking and completed concierge cases."
        activeTab={activeTab}
        onTabChange={handleTabChange}
        tabs={[
          { value: "pending", label: "Pending Assistance" },
          { value: "completed", label: "Completed" },
        ]}
      />

      {activeTab === "pending" && <PendingData embedded />}
      {activeTab === "completed" && <SuccessData embedded />}
    </Box>
  );
};

export default AdminAssistanceHub;
