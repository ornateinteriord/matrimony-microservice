import React, { useEffect } from "react";
import {
  Box,
  Card,
  CardActionArea,
  Chip,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import {
  ArrowForward,
  CurrencyRupee,
  HandshakeOutlined,
  NotificationsActiveOutlined,
  PaymentsOutlined,
  PeopleOutline,
  PhotoCameraOutlined,
  SupportAgentOutlined,
  VerifiedUserOutlined,
  WorkspacePremiumOutlined,
} from "@mui/icons-material";
import { Link } from "react-router-dom";
import "./dashboard.scss";
import { getAllUserCounts, useAdminUnreadNotificationCount } from "../../api/Admin";
import { toast } from "../../../utils/toast";
import { LoadingTextSpinner } from "../../../utils/common";
import { SANGAM_TOKENS } from "../../../theme/theme";
import AdminFolioHeader from "../hubs/AdminFolioHeader";

interface KpiCardProps {
  value: string | number;
  label: string;
  helper?: string;
  icon: React.ReactNode;
  link: string;
  accentBg: string;
  accentColor: string;
  badgeText?: string;
}

const formatCurrency = (val: any) => {
  const num = Number(val ?? 0);
  if (Number.isNaN(num)) return "₹0";
  return `₹${num.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
};

const DashboardCard: React.FC<KpiCardProps> = ({
  value,
  label,
  helper,
  icon,
  link,
  accentBg,
  accentColor,
  badgeText,
}) => (
  <Card
    elevation={0}
    sx={{
      height: "100%",
      borderRadius: "14px",
      backgroundColor: SANGAM_TOKENS.card,
      border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
      transition: "border-color 180ms ease, box-shadow 180ms ease",
      "&:hover": {
        borderColor: SANGAM_TOKENS.champagneGold,
        boxShadow: "0 8px 22px rgba(136, 19, 55, 0.07)",
      },
    }}
  >
    <CardActionArea
      component={Link}
      to={link}
      sx={{
        height: "100%",
        p: 2.25,
        display: "flex",
        flexDirection: "column",
        alignItems: "stretch",
        justifyContent: "space-between",
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1.5 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="caption"
            sx={{
              display: "block",
              fontWeight: 700,
              fontSize: "0.72rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: SANGAM_TOKENS.inkMuted,
            }}
          >
            {label}
          </Typography>
          <Typography
            sx={{
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 700,
              fontSize: { xs: "1.55rem", sm: "1.8rem" },
              color: SANGAM_TOKENS.midnightInk,
              fontVariantNumeric: "tabular-nums",
              lineHeight: 1.2,
              mt: 0.5,
            }}
          >
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: "12px",
            backgroundColor: accentBg,
            color: accentColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
      </Box>

      <Box
        sx={{
          mt: 2,
          pt: 1.25,
          borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
          {badgeText ? (
            <Chip
              size="small"
              label={badgeText}
              sx={{
                height: 22,
                fontSize: "0.7rem",
                fontWeight: 700,
                backgroundColor: accentBg,
                color: accentColor,
              }}
            />
          ) : (
            <Typography variant="caption" sx={{ color: SANGAM_TOKENS.inkMuted, fontWeight: 500 }}>
              {helper || "Open module"}
            </Typography>
          )}
        </Box>
        <ArrowForward sx={{ fontSize: 16, color: SANGAM_TOKENS.midnightInk, flexShrink: 0 }} />
      </Box>
    </CardActionArea>
  </Card>
);

const Dashboard: React.FC = () => {
  const { data: usersObj = {}, isFetching: isLoading, isError, error } = getAllUserCounts();
  const { data: unreadCount = 0 } = useAdminUnreadNotificationCount();

  useEffect(() => {
    if (isError && error) {
      toast.error((error as any)?.message || "Failed to load dashboard metrics");
    }
  }, [isError, error]);

  const memberStats: KpiCardProps[] = [
    {
      value: usersObj?.freeUser ?? 0,
      label: "Free Members",
      helper: "Browse active free profiles",
      icon: <PeopleOutline />,
      link: "/admin/user-table?tab=all&userType=free",
      accentBg: SANGAM_TOKENS.sandSoft,
      accentColor: SANGAM_TOKENS.midnightInk,
    },
    {
      value: usersObj?.silverUser ?? 0,
      label: "Silver Members",
      helper: "View Silver plan roster",
      icon: <VerifiedUserOutlined />,
      link: "/admin/user-table?tab=all&userType=silver",
      accentBg: SANGAM_TOKENS.tulsiTint,
      accentColor: SANGAM_TOKENS.tulsiJade,
    },
    {
      value: usersObj?.premiumUser ?? 0,
      label: "Premium Members",
      helper: "View Premium plan roster",
      icon: <WorkspacePremiumOutlined />,
      link: "/admin/user-table?tab=all&userType=premium",
      accentBg: SANGAM_TOKENS.champagneSoft,
      accentColor: SANGAM_TOKENS.champagneText,
    },
    {
      value: usersObj?.totalPaidUsers ?? 0,
      label: "Total Paid Users",
      helper: "Inspect active subscriptions",
      icon: <PaymentsOutlined />,
      link: "/admin/user-table?tab=upgrade",
      accentBg: SANGAM_TOKENS.tulsiTint,
      accentColor: SANGAM_TOKENS.tulsiJade,
    },
  ];

  const operationsStats: KpiCardProps[] = [
    {
      value: usersObj?.pendingImageVerificationsCount ?? 0,
      label: "Photo Approvals Pending",
      badgeText: "Needs review",
      icon: <PhotoCameraOutlined />,
      link: "/admin/user-table?tab=image-verify",
      accentBg: SANGAM_TOKENS.sindoorTint,
      accentColor: SANGAM_TOKENS.sindoorRose,
    },
    {
      value: usersObj?.pendingTransactionsCount ?? 0,
      label: "Pending Online Txns",
      badgeText: "Verify QR/UPI",
      icon: <PaymentsOutlined />,
      link: "/admin/onlinetransaction?tab=online",
      accentBg: SANGAM_TOKENS.champagneSoft,
      accentColor: SANGAM_TOKENS.champagneText,
    },
    {
      value: usersObj?.assistancePending ?? 0,
      label: "Assistance Pending",
      helper: "Concierge cases waiting",
      icon: <SupportAgentOutlined />,
      link: "/admin/pendingdata?tab=pending",
      accentBg: SANGAM_TOKENS.sandSoft,
      accentColor: SANGAM_TOKENS.midnightInk,
    },
    {
      value: usersObj?.assistanceSuccess ?? 0,
      label: "Assistance Completed",
      helper: "Resolved concierge cases",
      icon: <SupportAgentOutlined />,
      link: "/admin/pendingdata?tab=completed",
      accentBg: SANGAM_TOKENS.tulsiTint,
      accentColor: SANGAM_TOKENS.tulsiJade,
    },
    {
      value: formatCurrency(usersObj?.totalOnlineReceipts),
      label: "Total Online Receipts",
      helper: "Combined verified receipts",
      icon: <CurrencyRupee />,
      link: "/admin/onlinetransaction?tab=online",
      accentBg: SANGAM_TOKENS.champagneSoft,
      accentColor: SANGAM_TOKENS.champagneText,
    },
    {
      value: formatCurrency(usersObj?.paidReceiptsTotal),
      label: "Paid Plan Receipts",
      helper: "Membership upgrades collected",
      icon: <CurrencyRupee />,
      link: "/admin/onlinetransaction?tab=online",
      accentBg: SANGAM_TOKENS.tulsiTint,
      accentColor: SANGAM_TOKENS.tulsiJade,
    },
    {
      value: formatCurrency(usersObj?.assistanceReceiptsTotal),
      label: "Assistance Receipts",
      helper: "Concierge revenue collected",
      icon: <CurrencyRupee />,
      link: "/admin/onlinetransaction?tab=assistance",
      accentBg: SANGAM_TOKENS.sandSoft,
      accentColor: SANGAM_TOKENS.midnightInk,
    },
    {
      value: usersObj?.totalPromotersCount ?? 0,
      label: "Partner Promoters",
      helper: "Manage promoter network",
      icon: <HandshakeOutlined />,
      link: "/admin/promoters?tab=promoters",
      accentBg: SANGAM_TOKENS.champagneSoft,
      accentColor: SANGAM_TOKENS.champagneText,
    },
    {
      value: Number(unreadCount ?? usersObj?.unreadNotificationsCount ?? 0),
      label: "Unread Activity Alerts",
      badgeText: Number(unreadCount || 0) > 0 ? "Unread alerts" : "All caught up",
      icon: <NotificationsActiveOutlined />,
      link: "/admin/notification?tab=alerts",
      accentBg: Number(unreadCount || 0) > 0 ? SANGAM_TOKENS.sindoorTint : SANGAM_TOKENS.tulsiTint,
      accentColor: Number(unreadCount || 0) > 0 ? SANGAM_TOKENS.sindoorRose : SANGAM_TOKENS.tulsiJade,
    },
  ];

  return (
    <Box className="dashboard-content-main">
      <AdminFolioHeader
        eyebrow="Executive Overview"
        title="Girija Kalyana Operations Console"
        subtitle="Live membership tiers, verification queues, partner activity, and verified revenue ledgers."
      />

      {isLoading ? (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            borderRadius: "14px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            backgroundColor: SANGAM_TOKENS.card,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <LoadingTextSpinner />
        </Paper>
      ) : (
        <Stack spacing={3}>
          <Box>
            <Typography
              variant="overline"
              sx={{
                display: "block",
                mb: 1.25,
                color: SANGAM_TOKENS.inkMuted,
                fontWeight: 700,
                letterSpacing: "0.08em",
              }}
            >
              Membership Roster
            </Typography>
            <Grid container spacing={2}>
              {memberStats.map((stat) => (
                <Grid key={stat.label} size={{ xs: 12, sm: 6, lg: 3 }}>
                  <DashboardCard {...stat} />
                </Grid>
              ))}
            </Grid>
          </Box>

          <Box>
            <Typography
              variant="overline"
              sx={{
                display: "block",
                mb: 1.25,
                color: SANGAM_TOKENS.inkMuted,
                fontWeight: 700,
                letterSpacing: "0.08em",
              }}
            >
              Attention Queues & Verified Receipts
            </Typography>
            <Grid container spacing={2}>
              {operationsStats.map((stat) => (
                <Grid key={stat.label} size={{ xs: 12, sm: 6, md: 4 }}>
                  <DashboardCard {...stat} />
                </Grid>
              ))}
            </Grid>
          </Box>
        </Stack>
      )}
    </Box>
  );
};

export default Dashboard;
