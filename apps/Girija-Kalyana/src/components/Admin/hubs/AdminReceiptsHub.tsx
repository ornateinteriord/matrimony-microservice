import React from "react";
import { Box } from "@mui/material";
import { useSearchParams } from "react-router-dom";
import AdminFolioHeader from "./AdminFolioHeader";
import OnlineTransactionData from "../Receipts/OnlineTransactiondata";
import AssistanceOnlineTransactionData from "../Receipts/AssistanceOnlineTransactionData";
import UserReports from "../Reports/UserReports";

const TAB_ALIASES: Record<string, string> = {
  online: "online",
  assistance: "assistance",
  "user-reports": "user-reports",
  reports: "user-reports",
};

const AdminReceiptsHub: React.FC<{ defaultTab?: string }> = ({ defaultTab = "online" }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab") || defaultTab;
  const activeTab = TAB_ALIASES[rawTab] || "online";

  const handleTabChange = (nextTab: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", nextTab);
    setSearchParams(next, { replace: true });
  };

  return (
    <Box sx={{ width: "100%", maxWidth: "100%" }}>
      <AdminFolioHeader
        eyebrow="Ledger & Statements"
        title="Receipts & User Reports"
        subtitle="Verify online QR/Cashfree transactions, review assistance payments, and export member reports."
        activeTab={activeTab}
        onTabChange={handleTabChange}
        tabs={[
          { value: "online", label: "Online Transactions" },
          { value: "assistance", label: "Assistance Transactions" },
          { value: "user-reports", label: "User Reports" },
        ]}
      />

      {activeTab === "online" && <OnlineTransactionData embedded />}
      {activeTab === "assistance" && <AssistanceOnlineTransactionData embedded />}
      {activeTab === "user-reports" && <UserReports embedded />}
    </Box>
  );
};

export default AdminReceiptsHub;
