import React from "react";
import { Button, Typography, Chip, Tooltip, Box, IconButton } from "@mui/material";
import { VisibilityOutlined as VisibilityIcon } from "@mui/icons-material";
import { getRelativeTime } from "./common/date";
import { ViewImagesComponent } from "../components/Admin/imageVarify/ImageVerificationdata";
import { SANGAM_TOKENS } from "../theme/theme";


export const customStyles = {
  headCells: {
    style: {
      fontFamily: "'Outfit', sans-serif",
      fontSize: "12.5px",
      fontWeight: "700",
      textTransform: "uppercase" as const,
      letterSpacing: "0.05em",
      color: SANGAM_TOKENS.midnightInk,
      backgroundColor: SANGAM_TOKENS.sandSoft,
      paddingLeft: "16px",
      paddingRight: "16px",
      borderBottom: `1px solid ${SANGAM_TOKENS.sandBorder}`,
    },
  },
  cells: {
    style: {
      fontFamily: "'Outfit', sans-serif",
      fontSize: "13.5px",
      color: SANGAM_TOKENS.inkPrimary,
      paddingLeft: "16px",
      paddingRight: "16px",
    },
  },
  rows: {
    style: {
      minHeight: "56px",
      borderBottomColor: SANGAM_TOKENS.sandBorder,
      "&:hover": {
        backgroundColor: SANGAM_TOKENS.parchment,
      },
    },
  },
  pagination: {
    style: {
      fontFamily: "'Outfit', sans-serif",
      color: SANGAM_TOKENS.inkMuted,
      borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
      backgroundColor: SANGAM_TOKENS.card,
    },
  },
};

export const getPromoterTableColumns = (handleDetailsClick) => [
  {
    name: "Promoter's Name",
    selector: row => row.promoter_name,
    sortable: true,
  },
  {
    name: "Promoter's Code",
    selector: row => row.promoter_id,
  },
  {
    name: "Free Users",
    selector: row => row.freeCount,
  },
  {
    name: "Silver Users",
    selector: row => row.silverCount,
  },
  {
    name: "Premium Users",
    selector: row => row.premiumCount,
  },
  {
    name: "Total Users",
    selector: row => row.totalCount,
  },
  {
    name: "Action",
    cell: (row) => (
      <Button
        disabled={row.totalCount === 0}
        onClick={() => {
          handleDetailsClick(row)
        }}
        variant="contained"
        size="small"
        sx={{
          textTransform: 'none',
          height: 30,
          minHeight: 30,
          px: 1.5,
          fontSize: '0.76rem',
          fontWeight: 600,
          borderRadius: '6px',
          backgroundColor: SANGAM_TOKENS.midnightInk,
          '&:hover': { backgroundColor: SANGAM_TOKENS.midnightLight },
        }}
      >
        Details
      </Button>
    ),
  },
];
export const getPromoterUserListTable = () => [
  {
    name: "Registration No",
    selector: row => row.registration_no,
    sortable: true,
    width: '10%'
  },
  {
    name: "Promoter ID",
    selector: row => row.refered_by || "-",
    sortable: true,
    width: '10%'
  },
  {
    name: "Name",
    selector: row => `${row.first_name} ${row.last_name}`,
    sortable: true,
    width: '20%'
  },
  {
    name: "Email Id",
    selector: row => row?.username || row?.email_id,
    sortable: true,
    width: '30%'
  },
  {
    name: "Gender",
    selector: row => row?.gender,
    sortable: true,
    width: '15%'
  },
  {
    name: "User Type",
    selector: row => row.type_of_user,
    sortable: true,
    width: '15%'
  },
  {
    name: "Status",
    cell: row => (
      <Typography color={row.status === "active" ? "success" : "error"}>
        {row.status}
      </Typography>
    ),
    sortable: true,
    width: '10%'
  },
];
export const getPendingandSuccessUserDataColumns = () => [
  {
    name: "Registration No",
    selector: (row) => row.id,
    sortable: true,
  },
  {
    name: "Promoter ID",
    selector: (row) => row.refered_by || "-",
    sortable: true,
  },
  {
    name: "Name",
    selector: (row) => row.name,
    sortable: true,
  },
  {
    name: "Email",
    selector: (row) => row.email,
  },
  {
    name: "Phone",
    selector: (row) => row.phone,
  },
  {
    name: "Caste",
    selector: () => "-",
  },
  {
    name: "User Type",
    selector: () => "Free/Silver User",
  },
];

export const getImageVerificationColumns = (upgradeUserMutation, handleStatusUpdate) => [
  {
    name: "Registration No",
    selector: (row) => row.registration_no || row.ref_no,
    sortable: true,
    minWidth: "160px",
    grow: 1,
    cell: (row) => (
      <Typography
        variant="body2"
        sx={{
          fontWeight: 600,
          color: "#0f172a",
          fontFamily: "Outfit sans-serif",
          fontSize: "14px",
        }}
      >
        {row.registration_no || row.ref_no || "N/A"}
      </Typography>
    ),
  },
  {
    name: "Name",
    selector: (row) => row.first_name,
    sortable: true,
    minWidth: "160px",
    grow: 1,
    cell: (row) => (
      <Typography
        variant="body2"
        sx={{
          fontWeight: 500,
          color: "#334155",
          fontFamily: "Outfit sans-serif",
          fontSize: "14px",
        }}
      >
        {[row.first_name, row.last_name].filter(Boolean).join(" ") || "N/A"}
      </Typography>
    ),
  },
  {
    name: "Email ID",
    selector: (row) => row?.username || row?.email_id,
    sortable: true,
    minWidth: "220px",
    grow: 1.5,
    cell: (row) => {
      const email = row?.email_id || row?.username || "N/A";
      return (
        <Tooltip title={email} arrow placement="top">
          <Typography
            variant="body2"
            sx={{
              color: "#475569",
              maxWidth: "200px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              fontFamily: "Outfit sans-serif",
              fontSize: "13px",
            }}
          >
            {email}
          </Typography>
        </Tooltip>
      );
    },
  },
  {
    name: "Gender",
    selector: (row) => row.gender,
    sortable: true,
    minWidth: "120px",
    cell: (row) => (
      <Typography
        variant="body2"
        sx={{
          color: "#475569",
          fontFamily: "Outfit sans-serif",
          fontSize: "13px",
        }}
      >
        {row.gender || "-"}
      </Typography>
    ),
  },
  {
    name: "User Type",
    selector: (row) => row.user_role || row.type_of_user,
    sortable: true,
    minWidth: "130px",
    cell: (row) => {
      const role = row.user_role || row.type_of_user || "FreeUser";
      const isPremium = role.toLowerCase().includes("premium");
      const isSilver = role.toLowerCase().includes("silver");
      return (
        <Chip
          label={role}
          size="small"
          variant="outlined"
          sx={{
            fontWeight: 600,
            fontSize: "12px",
            fontFamily: "'Outfit', sans-serif",
            borderColor: isPremium ? SANGAM_TOKENS.champagneGold : isSilver ? SANGAM_TOKENS.midnightInk : SANGAM_TOKENS.sandBorder,
            color: isPremium ? SANGAM_TOKENS.champagneText : isSilver ? SANGAM_TOKENS.midnightInk : SANGAM_TOKENS.inkMuted,
            backgroundColor: isPremium ? SANGAM_TOKENS.champagneSoft : isSilver ? SANGAM_TOKENS.sandSoft : SANGAM_TOKENS.parchment,
          }}
        />
      );
    },
  },
  {
    name: "Image Status",
    selector: (row) => row.image_verification,
    sortable: true,
    minWidth: "140px",
    cell: (row) => {
      const isAct = (row.image_verification || "").toLowerCase() === "active";
      return (
        <Chip
          label={isAct ? "Active" : "Pending"}
          size="small"
          sx={{
            fontWeight: 600,
            fontSize: "12px",
            fontFamily: "Outfit sans-serif",
            textTransform: "capitalize",
            backgroundColor: isAct ? "#ecfdf5" : "#fffbeb",
            color: isAct ? "#059669" : "#d97706",
            border: `1px solid ${isAct ? "#a7f3d0" : "#fde68a"}`,
          }}
        />
      );
    },
  },
  {
    name: "Action",
    minWidth: "140px",
    cell: (row) => {
      const regNo = row.registration_no || row.ref_no;
      const isPendingMutation =
        upgradeUserMutation?.isPending &&
        upgradeUserMutation?.variables?.regno === regNo;
      const isActive = (row.image_verification || "").toLowerCase() === "active";
      const imgUrl =
        row.image ||
        (Array.isArray(row.images) && row.images.length > 0
          ? row.images[0]
          : null);
      const hasImage = Boolean(
        imgUrl &&
        typeof imgUrl === "string" &&
        imgUrl.trim() !== "" &&
        imgUrl !== "null" &&
        imgUrl !== "undefined"
      );
      const isDisabled = isPendingMutation || !hasImage;

      const actionButton = (
        <Button
          variant="contained"
          size="small"
          disabled={isDisabled}
          onClick={() => handleStatusUpdate(regNo, row.image_verification)}
          sx={{
            textTransform: "capitalize",
            fontSize: "12px",
            fontWeight: 600,
            fontFamily: "Outfit sans-serif",
            borderRadius: "6px",
            boxShadow: "none",
            minWidth: "85px",
            backgroundColor: isActive ? "#d97706" : "#10b981",
            "&:hover": {
              backgroundColor: isActive ? "#b45309" : "#059669",
              boxShadow: "none",
            },
            "&.Mui-disabled": {
              backgroundColor: "#e2e8f0",
              color: "#94a3b8",
            },
          }}
        >
          {isPendingMutation
            ? "Updating..."
            : isActive
              ? "Revoke"
              : "Approve"}
        </Button>
      );

      if (!hasImage) {
        return (
          <Tooltip title="No image uploaded to verify" arrow placement="top">
            <span>{actionButton}</span>
          </Tooltip>
        );
      }

      return actionButton;
    },
  },
  {
    name: "Image",
    minWidth: "130px",
    cell: (row) => {
      const imgUrl =
        row.image ||
        (Array.isArray(row.images) && row.images.length > 0
          ? row.images[0]
          : null);
      return imgUrl ? (
        <ViewImagesComponent
          image={imgUrl}
          id={row.registration_no || row.ref_no}
          loading={upgradeUserMutation?.isLoading}
        />
      ) : (
        <Typography
          variant="body2"
          sx={{
            color: "#94a3b8",
            fontStyle: "italic",
            fontSize: "12px",
            fontFamily: "Outfit sans-serif",
          }}
        >
          Not Uploaded
        </Typography>
      );
    },
  },
];

export const getRenewalsColumns = (handleRenew) => [
  {
    name: "Registration No",
    selector: (row) => row.registration_no,
    sortable: false,
  },
  {
    name: "Name",
    selector: (row) => row.first_name,
    sortable: true,
  },
  {
    name: "Email Id",
    selector: row => row?.username || row?.email_id,
    sortable: true,
  },
  {
    name: "Gender",
    selector: (row) => row.gender,
    sortable: false,
  },
  {
    name: "Expiry Date",
    selector: (row) => row.expiry_date,
    sortable: true,
  },
  {
    name: "Status",
    cell: (row) => (
      <Chip
        label={(row.status || "").toUpperCase()}
        sx={{
          backgroundColor: '#f5f5f5',
          color: row.status === 'expired'
            ? '#c62828'
            : row.status === 'pending'
              ? '#f57f17'
              : 'inherit',
        }}
        size="small"
      />

    ),
  },
  {
    name: "Renewal",
    cell: (row) => (
      <Button
        variant="contained"
        size="small"
        onClick={() => handleRenew(row)}
        disabled={!row.can_renew || !row.renewal_eligible}
        sx={{
          backgroundColor: SANGAM_TOKENS.tulsiJade,
          height: 30,
          minHeight: 30,
          px: 1.5,
          borderRadius: '6px',
          textTransform: 'none',
          fontSize: '0.76rem',
          fontWeight: 600,
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: '#0b543a'
          }
        }}
      >
        Renew
      </Button>
    ),
  },
];


export const getResetPasswordColumns = (handleOpenDialog) => [
  {
    name: "Registration No",
    selector: (row) => row.registration_no,
    sortable: true,
  },
  {
    name: "Name",
    selector: (row) => row.first_name,
    sortable: true,
  },
  {
    name: "Username",
    selector: row => row?.username || row?.email_id,
    sortable: true,
  },
  {
    name: "Password",
    selector: (row) => row.password,
  },
  {
    name: "Status",
    cell: (row) => (
      <Typography color={row.status === "active" ? "success" : "error"}>
        {row.status}
      </Typography>
    ),
    sortable: true,
  },
  {
    name: "Actions",
    minWidth: "150px",
    cell: (row) => (
      <Button
        variant="contained"
        size="small"
        sx={{
          textTransform: "none",
          height: 30,
          minHeight: 30,
          px: 1.5,
          fontSize: "0.76rem",
          fontWeight: 600,
          borderRadius: "6px",
          backgroundColor: SANGAM_TOKENS.midnightInk,
          "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
        }}
        onClick={() => handleOpenDialog(row)}
      >
        Change Password
      </Button>
    ),
  },
];


export const getPromotersUserDataColumns = (handleAction?: any) => [
  {
    name: "Promoter Name",
    selector: (row) => row.name,
    sortable: true,
  },
  {
    name: "Promocode",
    selector: (row) => "-",
    sortable: true,
  },
  {
    name: "Mobile",
    selector: (row) => row.phone,
    sortable: true,
  },
  {
    name: "Assistance Users",
    selector: (row) => "-",
    sortable: true,
  },
  {
    name: "Total Users",
    selector: (row) => "-",
    sortable: true,
  },
  {
    name: "Action",
    cell: (row) => (
      <Button
        variant="contained"
        color="primary"
        sx={{
          textTransform: "capitalize",
          backgroundColor: SANGAM_TOKENS.midnightInk,
          "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
        }}
        onClick={() => handleAction(row)}
      >
        Perform Action
      </Button>
    ),
  },
];

export const getPromotersDataColumns = (handleStatusChange) => [
  {
    name: "Promoter Name",
    selector: (row) => row.promoter_name || "-",
    sortable: true,
  },
  {
    name: "Promoter ID",
    selector: (row) => row.promoter_id || "-",
    sortable: true,
  },
  {
    name: "Mobile",
    selector: (row) => row.mobile || "-",
    sortable: true,
  },
  {
    name: "Email ID",
    selector: (row) => row.email || "-",
    sortable: true,
  },
  {
    name: "Membership",
    selector: (row) => (row.membership_type === "Premium" ? "Promoter" : (row.membership_type || "Promoter")),
    sortable: true,
  },
  {
    name: "Status",
    cell: (row) => (
      <Typography color={row.status === "active" ? "success" : row.status === "inactive" ? "error" : "warning"}>
        {row.status === "active" ? "Active" : row.status === "inactive" ? "Inactive" : "Pending"}
      </Typography>
    ),
    sortable: true,
  },
  {
    name: "Change Status",
    minWidth: "130px",
    cell: (row) => {
      const active = row.status === "active";
      return (
        <Button
          size="small"
          variant="outlined"
          onClick={() => handleStatusChange(row)}
          sx={{
            textTransform: "none",
            height: 30,
            minHeight: 30,
            px: 1.5,
            fontSize: "0.76rem",
            fontWeight: 600,
            borderRadius: "6px",
            backgroundColor: active ? SANGAM_TOKENS.sindoorTint : SANGAM_TOKENS.tulsiTint,
            color: active ? SANGAM_TOKENS.sindoorRose : SANGAM_TOKENS.tulsiJade,
            borderColor: active ? "#EAB4BF" : "#B7E1D1",
            "&:hover": {
              backgroundColor: active ? SANGAM_TOKENS.sindoorRose : SANGAM_TOKENS.tulsiJade,
              color: "#FFFFFF",
              borderColor: active ? SANGAM_TOKENS.sindoorRose : SANGAM_TOKENS.tulsiJade,
            },
          }}
        >
          {active ? "Deactivate" : "Activate"}
        </Button>
      );
    },
  },
];

export interface UserTableInlineActions {
  onViewProfile?: (row: any) => void;
  onUpgrade?: (row: any) => void;
  onResetPassword?: (row: any) => void;
  onToggleStatus?: (regno: string, status: string) => void;
  updatingRegno?: string | null;
}

export const getUserTableColumns = (
  formatUserRole: (role?: string) => string,
  inlineActions?: UserTableInlineActions
) => {
  const cols: any[] = [
    {
      name: "#",
      selector: (row: any, index: number) => index + 1,
      sortable: true,
      width: "60px",
    },
    {
      name: "Username",
      selector: (row: any) => row?.username || row?.email_id,
      sortable: true,
      minWidth: "185px",
    },
    {
      name: "Password",
      selector: (row: any) => row?.password || "-",
      sortable: false,
      minWidth: "140px",
    },
    {
      name: "Reference No",
      selector: (row: any) => row.registration_no,
      sortable: true,
      minWidth: "140px",
    },
    {
      name: "Promoter ID",
      selector: (row: any) => row.refered_by || "-",
      sortable: true,
      minWidth: "115px",
    },
    {
      name: "Membership",
      cell: (row: any) => {
        const role = row?.user_role || row?.type_of_user;
        const isPremium = role === "PremiumUser";
        const isSilver = role === "SilverUser";
        const isFree = role === "FreeUser";
        return (
          <Chip
            size="small"
            label={formatUserRole(role)}
            sx={{
              fontWeight: 600,
              fontSize: "0.75rem",
              backgroundColor: isPremium
                ? SANGAM_TOKENS.champagneSoft
                : isSilver
                  ? SANGAM_TOKENS.sandSoft
                  : isFree
                    ? SANGAM_TOKENS.tulsiTint
                    : SANGAM_TOKENS.parchment,
              color: isPremium
                ? SANGAM_TOKENS.champagneText
                : isSilver
                  ? SANGAM_TOKENS.midnightInk
                  : isFree
                    ? SANGAM_TOKENS.tulsiJade
                    : SANGAM_TOKENS.inkMuted,
              border: `1px solid ${isPremium ? SANGAM_TOKENS.champagneGold : SANGAM_TOKENS.sandBorder}`,
            }}
          />
        );
      },
      sortable: true,
      minWidth: "130px",
    },
    {
      name: "Status",
      cell: (row: any) => {
        const active = (row.status || "").toLowerCase() === "active";
        return (
          <Chip
            size="small"
            label={row.status ? row.status.charAt(0).toUpperCase() + row.status.slice(1) : "Pending"}
            sx={{
              fontWeight: 600,
              fontSize: "0.75rem",
              backgroundColor: active ? SANGAM_TOKENS.tulsiTint : SANGAM_TOKENS.sindoorTint,
              color: active ? SANGAM_TOKENS.tulsiJade : SANGAM_TOKENS.sindoorRose,
            }}
          />
        );
      },
      sortable: true,
      minWidth: "110px",
    },
    {
      name: "Last Login",
      selector: (row: any) => (row.last_loggedin ? getRelativeTime(row.last_loggedin) : "Never"),
      sortable: true,
      minWidth: "120px",
    },
  ];

  if (inlineActions) {
    cols.push({
      name: "Actions",
      minWidth: "305px",
      grow: 1.5,
      ignoreRowClick: true,
      allowOverflow: true,
      cell: (row: any) => {
        const regno = row.registration_no || row.ref_no;
        const isActive = (row.status || "").toLowerCase() === "active";
        const isBusy = inlineActions.updatingRegno === regno;
        return (
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              flexWrap: { xs: "wrap", lg: "nowrap" },
              gap: "6px",
              py: 0.75,
            }}
          >
            {inlineActions.onViewProfile && (
              <Tooltip title="View Profile" arrow>
                <IconButton
                  size="small"
                  aria-label={`View profile for ${row?.username || regno || "user"}`}
                  onClick={() => inlineActions.onViewProfile?.(row)}
                  sx={{
                    width: 30,
                    height: 30,
                    borderRadius: "6px",
                    border: "1px solid #D6CEC2",
                    backgroundColor: "#FFFFFF",
                    color: SANGAM_TOKENS.midnightInk,
                    "&:hover": {
                      backgroundColor: SANGAM_TOKENS.sandSoft,
                      borderColor: SANGAM_TOKENS.midnightInk,
                    },
                  }}
                >
                  <VisibilityIcon sx={{ fontSize: 17 }} />
                </IconButton>
              </Tooltip>
            )}
            {inlineActions.onUpgrade && (
              <Button
                size="small"
                variant="outlined"
                onClick={() => inlineActions.onUpgrade?.(row)}
                sx={{
                  height: 30,
                  minHeight: 30,
                  minWidth: "auto",
                  px: 1.25,
                  py: 0,
                  whiteSpace: "nowrap",
                  textTransform: "none",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  borderRadius: "6px",
                  borderColor: SANGAM_TOKENS.champagneGold,
                  backgroundColor: SANGAM_TOKENS.champagneSoft,
                  color: SANGAM_TOKENS.champagneText,
                  "&:hover": {
                    backgroundColor: SANGAM_TOKENS.champagneGold,
                    color: SANGAM_TOKENS.midnightInk,
                    borderColor: SANGAM_TOKENS.champagneGold,
                  },
                }}
              >
                Upgrade
              </Button>
            )}
            {inlineActions.onResetPassword && (
              <Button
                size="small"
                variant="outlined"
                onClick={() => inlineActions.onResetPassword?.(row)}
                sx={{
                  height: 30,
                  minHeight: 30,
                  minWidth: "auto",
                  px: 1.25,
                  py: 0,
                  whiteSpace: "nowrap",
                  textTransform: "none",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  borderRadius: "6px",
                  borderColor: "#D6CEC2",
                  backgroundColor: "#FFFFFF",
                  color: SANGAM_TOKENS.midnightInk,
                  "&:hover": {
                    backgroundColor: SANGAM_TOKENS.sandSoft,
                    borderColor: SANGAM_TOKENS.midnightInk,
                  },
                }}
              >
                Reset PW
              </Button>
            )}
            {inlineActions.onToggleStatus && (
              <Button
                size="small"
                variant="outlined"
                disabled={isBusy}
                onClick={() => inlineActions.onToggleStatus?.(regno, row.status)}
                sx={{
                  height: 30,
                  minHeight: 30,
                  minWidth: "auto",
                  px: 1.25,
                  py: 0,
                  whiteSpace: "nowrap",
                  textTransform: "none",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  borderRadius: "6px",
                  borderColor: isActive ? "#EAB4BF" : "#B7E1D1",
                  backgroundColor: isActive ? SANGAM_TOKENS.sindoorTint : SANGAM_TOKENS.tulsiTint,
                  color: isActive ? SANGAM_TOKENS.sindoorRose : SANGAM_TOKENS.tulsiJade,
                  "&:hover": {
                    backgroundColor: isActive ? SANGAM_TOKENS.sindoorRose : SANGAM_TOKENS.tulsiJade,
                    color: "#FFFFFF",
                    borderColor: isActive ? SANGAM_TOKENS.sindoorRose : SANGAM_TOKENS.tulsiJade,
                  },
                }}
              >
                {isBusy ? "..." : isActive ? "Deactivate" : "Activate"}
              </Button>
            )}
          </Box>
        );
      },
    });
  }

  return cols;
};

export const getPromotersEarningsColumns = (handleDetailsClick) => [
  {
    name: "Promoter Code",
    selector: (row) => row.referal_by || "-",
    sortable: true,
  },
  {
    name: "Promoter Name",
    selector: (row) => row.promoter_name || "-",
    sortable: true,
  },
  {
    name: "Contact Info",
    selector: (row) => row.mobile && row.email ? `${row.mobile} / ${row.email}` : (row.mobile || row.email || "-"),
    sortable: false,
  },
  {
    name: "Bank Account",
    selector: (row) => row.account_number ? `A/c: ${row.account_number}${row.bank_ifsc ? ` (${row.bank_ifsc})` : ""}` : "-",
    sortable: false,
  },
  {
    name: "Total Earnings",
    selector: (row) => `₹${row.totalAmount || 0}`,
    sortable: true,
  },
  {
    name: "Total Transactions",
    selector: (row) => row.count || 0,
    sortable: true,
  },
  {
    name: "Status",
    selector: (row) => row.status,
    sortable: true,
    cell: (row) => (
      <span style={{ color: row.status === "pending" ? "#d32f2f" : "#2e7d32", fontWeight: 600 }}>
        {row.status}
      </span>
    ),
  },
  {
    name: "Action",
    cell: (row) => (
      <Button
        variant="contained"
        color="secondary"
        size="small"
        onClick={() => handleDetailsClick(row)}
        sx={{ textTransform: "capitalize" }}
      >
        Details
      </Button>
    ),
  },
];
export const getTransactionDetailsDialogColumns = () => [
  {
    name: "Referred User Reg No",
    selector: (row) => row.ref_no || "-",
    sortable: true,
  },
  {
    name: "Referred User Email",
    selector: (row) => row.user_email || row.emailid || "-",
    sortable: true,
  },
  {
    name: "Referred User Mobile",
    selector: (row) => row.user_mobile || row.mobile || "-",
    sortable: true,
  },
  {
    name: "Promoter Earning",
    selector: (row) => `₹${row.amount_earned || 0}`,
    sortable: true,
  },
  {
    name: "Transaction No",
    selector: (row) => row.transaction_no || "-",
    sortable: true,
  },
  {
    name: "Date",
    selector: (row) => row.transaction_date || row.date || "-",
    sortable: true,
  },
  {
    name: "Plan Type",
    selector: (row) => row.usertype || "-",
    sortable: true,
  },
];

export const getPromotersTransactionsColumns = () => [
  {
    name: "Promo Code",
    selector: (row) => row.promocode || "-",
    sortable: true,
  },
  {
    name: "Transaction ID",
    selector: (row) => row.transaction_no || "-",
    sortable: true,
  },
  {
    name: "Transaction Date",
    selector: (row) => row.transaction_date || "-",
    sortable: true,
  },
  {
    name: "Amount",
    selector: (row) => `₹${row.amount || "0"}`,
    sortable: true,
  },
  {
    name: "Payment Mode",
    selector: (row) => row.mode_of_payment || "-",
    sortable: true,
  },
  {
    name: "Status",
    selector: (row) => row.status,
    cell: (row) => (
      <Typography color={row.status === "active" ? "success" : "error"}>
        {row.status}
      </Typography>
    ),
    sortable: true,
  },
];

export const getUserUpgradeColumns = (handleUpgrade?: any, setUpgradeDialogOpen?: any) => [
  {
    name: "Registration No",
    selector: row => row.registration_no,
    sortable: true,
  },
  {
    name: "Promoter ID",
    selector: row => row.refered_by || "-",
    sortable: true,
  },
  {
    name: "Name",
    selector: row => `${row.first_name} ${row.last_name}`,
    sortable: true,
  },
  {
    name: "Email Id",
    selector: row => row?.username || row?.email_id,
    sortable: true,
  },
  {
    name: "User Type",
    selector: row => row.type_of_user,
    sortable: true,
  },
  {
    name: "Status",
    cell: row => (
      <Typography color={row.status === "active" ? "success" : "error"}>
        {row.status}
      </Typography>
    ),
    sortable: true,
  },
  {
    name: "Upgrade",
    cell: row => (
      <Button
        variant="contained"
        size="small"
        onClick={() => handleUpgrade(row)}
        sx={{
          height: 30,
          minHeight: 30,
          px: 1.5,
          borderRadius: "6px",
          fontSize: "0.76rem",
          fontWeight: 600,
          textTransform: "none",
          backgroundColor: SANGAM_TOKENS.midnightInk,
          "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
        }}
      >
        Upgrade
      </Button>
    ),
  },
];
export const getUserDataColumns = (upgradeUserMutation, handleUpgrade) => [
  {
    name: "Registration No",
    selector: row => row.registration_no,
    sortable: true,
  },
  {
    name: "Promoter ID",
    selector: row => row.refered_by || "-",
    sortable: true,
  },
  {
    name: "Name",
    selector: row => `${row.first_name} ${row.last_name}`,
    sortable: true,
  },
  {
    name: "Email Id",
    selector: row => row?.username || row?.email_id,
    sortable: true,
  },
  {
    name: "Gender",
    selector: row => row.gender,
    sortable: true,
  },
  {
    name: "User Type",
    selector: row => row.type_of_user,
    sortable: true,
  },
  {
    name: "Status",
    cell: row => (
      <Typography color={row.status === "active" ? "success" : "error"}>
        {row.status}
      </Typography>
    ),
    sortable: true,
  },
  {
    name: "Upgrade",
    cell: row => (
      <Button
        variant="contained"
        size="small"
        disabled={upgradeUserMutation.isPending && upgradeUserMutation.variables?.regno === row.registration_no}
        sx={{
          textTransform: "capitalize", backgroundColor: row.status === "active" ? "#f44336" : "#4caf50", "&:hover": {
            backgroundColor: row.status === "active" ? "#d32f2f" : "#388e3c",
          },
        }}
        onClick={() => handleUpgrade(row.registration_no, row.status)}
      >
        {upgradeUserMutation.isPending &&
          upgradeUserMutation.variables?.regno === row.registration_no
          ? "Processing..."
          : row.status === "active"
            ? "Deactivate"
            : "Activate"}
      </Button>
    ),
  },
];

export const getAssistancePendingColumns = () => [
  {
    name: "Registration No",
    selector: row => row.registration_no,
    sortable: true,
  },
  {
    name: "Name",
    selector: row => `${row.first_name} ${row.last_name}`,
    sortable: true,
  },
  {
    name: "Email",
    selector: row => row?.username || row?.email_id,
    sortable: true,
  },
  {
    name: "Phone",
    selector: row => row.mobile_no,
    sortable: true,
  },
  {
    name: "Caste",
    selector: row => row.caste,
    sortable: true,
  },
  {
    name: "User Type",
    selector: row => row.type_of_user,
    sortable: true,
  },

];

export const getAssistanceSuccessColumns = () => [
  {
    name: "Registration No",
    selector: row => row.registration_no,
    sortable: true,
  },
  {
    name: "Name",
    selector: row => `${row.first_name} ${row.last_name}`,
    sortable: true,
  },
  {
    name: "Email",
    selector: row => row?.username || row?.email_id,
    sortable: true,
  },
  {
    name: "Phone",
    selector: row => row.mobile_no,
    sortable: true,
  },
  {
    name: "Caste",
    selector: row => row.caste,
    sortable: true,
  },
  {
    name: "User Type",
    selector: row => row.type_of_user,
    sortable: true,
  },

];


export const getOnlineTransactionColumns = (onUpdateClick) => [
  {
    name: "Date",
    selector: (row) => new Date(row.date).toLocaleDateString(),
    sortable: true,
  },
  {
    name: "User Type",
    selector: (row) => row.usertype || "-",
    sortable: true,
  },
  {
    name: "Registration No",
    selector: (row) => row.registration_no,
    sortable: true,
  },
  {
    name: "Bank Reference Number",
    selector: (row) => row.bank_ref_num,
    sortable: true,
  },
  {
    name: "Mode Of Payment",
    selector: (row) => row.mode || "-",
    sortable: false,
  },
  {
    name: "Amount",
    selector: (row) => `Rs.${row.amount}`,
    sortable: true,
  },
  {
    name: "Status",
    cell: (row) => (
      <Typography color={row.status === "TXN_SUCCESS" || row.status === "success" ? "#4caf50" : "#ff9800"} fontWeight={600}>
        {row.status}
      </Typography>
    ),
    sortable: true,
  },
  {
    name: "Actions",
    cell: (row) => (
      <Button
        variant="contained"
        size="small"
        color="primary"
        onClick={() => onUpdateClick && onUpdateClick(row)}
        sx={{ textTransform: "none", fontSize: "0.85rem", backgroundColor: SANGAM_TOKENS.midnightInk, borderRadius: "8px", "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight } }}
      >
        Update
      </Button>
    ),
    ignoreRowClick: true,
    allowOverflow: true,
    button: true,
  },
];


export const getAssistanceOnlineTransactionDataColumns = () => [
  {
    name: "Date",
    selector: (row) => row.date,
    sortable: true,
  },
  {
    name: "UserName",
    selector: row => row?.username || row?.email_id,
    sortable: true,
  },
  {
    name: "Registration No",
    selector: (row) => row.registration_no,
    sortable: true,
  },
  {
    name: "Bank Reference Number",
    selector: (row) => row.bank_ref_no,
    sortable: true,
  },
  {
    name: "Mode Of Payment",
    selector: (row) => row.mode,
    sortable: true,
  },
  {
    name: "Amount",
    selector: (row) => row.amount,
    sortable: true,
  },
  {
    name: "Status",
    cell: (row) => (
      <Typography color={row.status === "TXN_SUCCESS" ? "success" : "error"}>
        {row.status}
      </Typography>
    ),
    sortable: true,
  },
];


export const getReceiptVoucherColumns = () => [
  {
    name: "ID",
    selector: (row) => row.id,
    sortable: true,
  },
  {
    name: "Name",
    selector: (row) => row.name,
    sortable: true,
  },
  {
    name: "Username",
    selector: row => row?.username || row?.email_id,
    sortable: true,
  },
  {
    name: "Email",
    selector: row => row?.username || row?.email_id,
    sortable: true,
  },
  {
    name: "Phone",
    selector: (row) => row.phone,
    sortable: true,
  },
  {
    name: "City",
    selector: (row) => row.address.city,
    sortable: true,
  },
];


export const getUserReportsColumns = () => [
  {
    name: "Activation Date",
    selector: (row) => row.registration_date,
    sortable: true,
  },
  {
    name: "Registration No",
    selector: (row) => row.registration_no,
    sortable: true,
  },
  {
    name: "Name",
    selector: (row) => `${row.first_name} ${row.last_name}`,
    sortable: true,
  },
  {
    name: "Gender",
    selector: (row) => row.gender,
    sortable: true,
  },
  {
    name: "Status",
    cell: (row) => (
      <Typography color={row.status === "active" ? "success" : "error"}>
        {row.status}
      </Typography>
    ),
    sortable: true,
  },
];

export const getRenewalsReportColumns = () => [
  {
    name: "Transaction Date",
    selector: () => "09-10-2024",
    sortable: true,
  },
  {
    name: "Registration No",
    selector: (row) => row.id,
    sortable: true,
  },
  {
    name: "Name",
    selector: (row) => row.name,
    sortable: true,
  },
  {
    name: "Gender",
    selector: () => "-",
    sortable: false,
  },
  {
    name: "Status",
    cell: (row, index) => (
      <Typography
        variant="body2"
        color={index % 2 === 0 ? "#4caf50" : "#f44336"}
      >
        {index % 2 === 0 ? "Active" : "Expires"}
      </Typography>
    ),
    sortable: true,
  },
];

export const getReceiptsReportColumns = () => [
  {
    name: "Date",
    selector: () => "03-01-2025",
    sortable: true,
  },
  {
    name: "Registration No",
    selector: (row) => row.id,
    sortable: true,
  },
  {
    name: "UserName",
    selector: row => row?.username || row?.email_id,
    sortable: true,
  },
  {
    name: "Bank Reference Number",
    selector: (row) => row.phone,
    sortable: true,
  },
  {
    name: "Mode of Payment",
    selector: () => "-",
    sortable: false,
  },
  {
    name: "Amount",
    selector: () => "Rs.",
    sortable: false,
  },
  {
    name: "Status",
    cell: (row) => (
      <Typography
        color={row.id % 2 === 0 ? "#4caf50" : "#f44336"}
        sx={{ fontFamily: "Outfit sans-serif", fontSize: "17px" }}
      >
        {row.id % 2 === 0 ? "Success" : "Pending"}
      </Typography>
    ),
    sortable: true,
  },
];

export const getNotificationDataColumns = () => [
  {
    name: "News ID",
    selector: (row) => row.news_id,
    sortable: true,
  },
  {
    name: "News Details",
    selector: (row) => row.news_details,
    sortable: false,
  },
  {
    name: "From Date",
    selector: (row) => row.from_date,
    sortable: true,
  },
  {
    name: "To Date",
    selector: (row) => row.to_date,
    sortable: true,
  },
  {
    name: "Type Of News",
    selector: (row) => row.news_type,
    sortable: false,
  },
  {
    name: "Status",
    cell: (row) => (
      <Typography color={row.status === "active" ? "success" : "error"}>
        {row.status}
      </Typography>
    ),
    sortable: true,
  },
];


