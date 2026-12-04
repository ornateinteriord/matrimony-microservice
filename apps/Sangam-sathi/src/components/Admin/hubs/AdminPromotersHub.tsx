import React from "react";
import { Box } from "@mui/material";
import { useSearchParams } from "react-router-dom";
import AdminFolioHeader from "./AdminFolioHeader";
import PromotersData from "../PromoterData/PromotersData";
import PromotersUsers from "../PromotersUsers/PromotersUsers";
import PayToPromoterData from "../PromoterManagement/PayToPromoterData";
import PromotersEarningsData from "../PromotersEarnings/PromotersEarningsData";

const TAB_ALIASES: Record<string, string> = {
  promoters: "promoters",
  "promoter-users": "promoter-users",
  users: "promoter-users",
  payouts: "payouts",
  earnings: "earnings",
};

const AdminPromotersHub: React.FC<{ defaultTab?: string }> = ({ defaultTab = "promoters" }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab") || defaultTab;
  const activeTab = TAB_ALIASES[rawTab] || "promoters";

  const handleTabChange = (nextTab: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", nextTab);
    setSearchParams(next, { replace: true });
  };

  return (
    <Box sx={{ width: "100%", maxWidth: "100%" }}>
      <AdminFolioHeader
        eyebrow="Partner Network"
        title="Promoters & Referrals"
        subtitle="Onboard partners, inspect promoter-referred rosters, settlements, and partner earnings."
        activeTab={activeTab}
        onTabChange={handleTabChange}
        tabs={[
          { value: "promoters", label: "Promoters" },
          { value: "promoter-users", label: "Promoter Users" },
          { value: "payouts", label: "Pay to Promoters" },
          { value: "earnings", label: "Earnings & Txns" },
        ]}
      />

      {activeTab === "promoters" && <PromotersData embedded />}
      {activeTab === "promoter-users" && <PromotersUsers embedded />}
      {activeTab === "payouts" && <PayToPromoterData embedded />}
      {activeTab === "earnings" && <PromotersEarningsData embedded />}
    </Box>
  );
};

export default AdminPromotersHub;
