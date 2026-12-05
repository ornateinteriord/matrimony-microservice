import React from "react";
import { Box } from "@mui/material";
import { useSearchParams } from "react-router-dom";
import { getAllUserCounts } from "../../api/Admin";
import AdminFolioHeader from "./AdminFolioHeader";
import UserTable from "../UserManagement/UserTable";
import UserData from "../userData/UserData";
import RenewalsData from "../renewalsdata/RenewalsData";
import ResetPassword from "../resetpassword/ResetPassword";
import ImageVerificationData from "../imageVarify/ImageVerificationdata";

const TAB_ALIASES: Record<string, string> = {
  all: "all",
  upgrade: "upgrade",
  renewals: "renewals",
  "reset-password": "reset-password",
  resetpass: "reset-password",
  "image-verify": "image-verify",
  imageverify: "image-verify",
};

const AdminUsersHub: React.FC<{ defaultTab?: string }> = ({ defaultTab = "all" }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab") || defaultTab;
  const activeTab = TAB_ALIASES[rawTab] || "all";
  const { data: counts = {} } = getAllUserCounts();
  const pendingPhotos = Number(counts?.pendingImageVerificationsCount ?? 0);

  const handleTabChange = (nextTab: string) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", nextTab);
    setSearchParams(next, { replace: true });
  };

  return (
    <Box sx={{ width: "100%", maxWidth: "100%" }}>
      <AdminFolioHeader
        eyebrow="Member Administration"
        title="Member Directory & Approvals"
        subtitle="Manage registrations, upgrades, membership renewals, password resets, and photo verification."
        activeTab={activeTab}
        onTabChange={handleTabChange}
        tabs={[
          { value: "all", label: "All Users" },
          { value: "upgrade", label: "Upgrade Plan" },
          { value: "renewals", label: "Renewals" },
          { value: "reset-password", label: "Reset Password" },
          { value: "image-verify", label: "Image Verification", badgeCount: pendingPhotos },
        ]}
      />

      {activeTab === "all" && <UserTable embedded />}
      {activeTab === "upgrade" && <UserData embedded />}
      {activeTab === "renewals" && <RenewalsData embedded />}
      {activeTab === "reset-password" && <ResetPassword embedded />}
      {activeTab === "image-verify" && <ImageVerificationData embedded />}
    </Box>
  );
};

export default AdminUsersHub;
