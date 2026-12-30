import React from "react";
import {
  Box,
  Chip,
  Dialog,
  DialogContent,
  Drawer,
  IconButton,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  AdminPanelSettings as AdminIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import ProfileView from "../../Userprofile/profile/ProfileView";
import { useBackDismiss } from "../../../hooks/usePlatformShell";
import { getRelativeTime } from "../../../utils/common/date";
import { SANGAM_TOKENS } from "../../../theme/theme";

interface AdminUserProfileDialogProps {
  open: boolean;
  onClose: () => void;
  user: any | null;
}

const formatDisplayDate = (value: any, includeTime = false): string => {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return includeTime ? parsed.toLocaleString() : parsed.toLocaleDateString();
};

const formatRoleLabel = (role?: string): string => {
  if (!role) return "Free";
  if (role.toLowerCase() === "assistance") return "Assistance";
  return role.replace("User", "").replace(/^\w/, (c) => c.toUpperCase());
};

const AdminMetaItem: React.FC<{ label: string; value?: React.ReactNode }> = ({
  label,
  value,
}) => (
  <Box
    sx={{
      p: 1.25,
      borderRadius: "10px",
      backgroundColor: SANGAM_TOKENS.parchment,
      border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
      minWidth: 0,
    }}
  >
    <Typography
      variant="caption"
      sx={{
        color: SANGAM_TOKENS.inkMuted,
        fontWeight: 600,
        display: "block",
        textTransform: "uppercase",
        fontSize: "0.68rem",
        letterSpacing: "0.05em",
      }}
    >
      {label}
    </Typography>
    <Typography
      variant="body2"
      sx={{
        color: SANGAM_TOKENS.inkPrimary,
        fontWeight: 600,
        fontSize: "0.86rem",
        mt: 0.25,
        wordBreak: "break-word",
      }}
    >
      {value ?? "—"}
    </Typography>
  </Box>
);

const AdminUserProfileDialog: React.FC<AdminUserProfileDialogProps> = ({
  open,
  onClose,
  user,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  useBackDismiss(Boolean(open), onClose);

  const regNo = user?.registration_no || user?.ref_no || "N/A";
  const statusRaw = String(user?.status || "pending");
  const statusLabel = statusRaw.charAt(0).toUpperCase() + statusRaw.slice(1);
  const isActive = statusRaw.toLowerCase() === "active";
  const roleRaw = user?.user_role || user?.type_of_user;
  const fullName =
    user?.full_name ||
    user?.fullname ||
    `${user?.first_name || ""} ${user?.last_name || ""}`.trim() ||
    user?.username ||
    "Member Profile";

  const paidAmount = user?.last_paid_amount ?? user?.amount_paid;
  const paidDisplay =
    paidAmount !== undefined && paidAmount !== null && paidAmount !== ""
      ? `₹${paidAmount}${user?.last_reference_number ? ` • Ref: ${user.last_reference_number}` : ""}`
      : "—";

  const lastLoginDisplay = user?.last_loggedin
    ? `${getRelativeTime(user.last_loggedin)} (${formatDisplayDate(user.last_loggedin, true)})`
    : "Never";

  const body = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        backgroundColor: SANGAM_TOKENS.parchment,
      }}
    >
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          py: 1.5,
          backgroundColor: SANGAM_TOKENS.card,
          borderBottom: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1, minWidth: 0 }}>
          <Typography
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              fontSize: { xs: "1.05rem", sm: "1.2rem" },
              color: SANGAM_TOKENS.inkPrimary,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {fullName}
          </Typography>
          <Chip
            label={`ID: ${regNo}`}
            size="small"
            sx={{
              backgroundColor: SANGAM_TOKENS.parchment,
              border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
              color: SANGAM_TOKENS.inkMuted,
              fontWeight: 700,
              fontSize: "0.72rem",
            }}
          />
          <Chip
            label={statusLabel}
            size="small"
            sx={{
              fontWeight: 700,
              fontSize: "0.72rem",
              backgroundColor: isActive ? SANGAM_TOKENS.tulsiTint : SANGAM_TOKENS.sindoorTint,
              color: isActive ? SANGAM_TOKENS.tulsiJade : SANGAM_TOKENS.sindoorRose,
            }}
          />
        </Box>

        <IconButton
          onClick={onClose}
          aria-label="Close Profile Viewer"
          sx={{
            backgroundColor: SANGAM_TOKENS.parchment,
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            color: SANGAM_TOKENS.inkPrimary,
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          p: { xs: 1.5, sm: 3 },
        }}
      >
        {user && (
          <Box sx={{ maxWidth: 1200, width: "100%", mx: "auto" }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.5 },
                mb: 2.5,
                borderRadius: "16px",
                border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                backgroundColor: SANGAM_TOKENS.card,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  mb: 2,
                  pb: 1,
                  borderBottom: `2px solid ${SANGAM_TOKENS.parchment}`,
                }}
              >
                <Box
                  sx={{
                    color: SANGAM_TOKENS.midnightInk,
                    mr: 1.25,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <AdminIcon />
                </Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: "1.08rem",
                    fontWeight: 700,
                    color: SANGAM_TOKENS.inkPrimary,
                  }}
                >
                  Account & Membership Details
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                    md: "repeat(3, 1fr)",
                    lg: "repeat(4, 1fr)",
                  },
                  gap: 1.25,
                }}
              >
                <AdminMetaItem label="Username / Email" value={user.username || user.email_id || "—"} />
                <AdminMetaItem label="Password" value={user.password || "—"} />
                <AdminMetaItem label="Registration No" value={regNo} />
                <AdminMetaItem label="Membership Plan" value={formatRoleLabel(roleRaw)} />
                <AdminMetaItem label="Account Status" value={statusLabel} />
                <AdminMetaItem
                  label="Promoter / Referred By"
                  value={
                    user.refered_by
                      ? `${user.refered_by}${user.refered_name ? ` (${user.refered_name})` : ""}`
                      : "—"
                  }
                />
                <AdminMetaItem label="Plan Expiry Date" value={formatDisplayDate(user.expiry_date)} />
                <AdminMetaItem label="Last Payment" value={paidDisplay} />
                <AdminMetaItem label="Registered On" value={formatDisplayDate(user.createdAt || user.registration_date)} />
                <AdminMetaItem label="Last Login" value={lastLoginDisplay} />
                <AdminMetaItem
                  label="Photo Verification"
                  value={
                    user.image_verification
                      ? String(user.image_verification).charAt(0).toUpperCase() +
                        String(user.image_verification).slice(1)
                      : "Pending"
                  }
                />
                <AdminMetaItem label="Photo Privacy" value={user.secure_image || "disable"} />
              </Box>
            </Paper>
          </Box>
        )}

        <ProfileView userProfile={user} isOwner={false} />
      </Box>
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        anchor="bottom"
        open={Boolean(open)}
        onClose={onClose}
        ModalProps={{ disableScrollLock: true }}
        sx={{ zIndex: (t) => t.zIndex.modal }}
        PaperProps={{
          sx: {
            borderTopLeftRadius: "20px",
            borderTopRightRadius: "20px",
            height: "92dvh",
            backgroundColor: SANGAM_TOKENS.parchment,
            overflow: "hidden",
          },
        }}
      >
        {body}
      </Drawer>
    );
  }

  return (
    <Dialog
      open={Boolean(open)}
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      PaperProps={{
        sx: {
          borderRadius: "16px",
          overflow: "hidden",
          maxHeight: "90dvh",
          backgroundColor: SANGAM_TOKENS.parchment,
        },
      }}
    >
      <DialogContent sx={{ p: 0, display: "flex", flexDirection: "column", height: "86dvh" }}>
        {body}
      </DialogContent>
    </Dialog>
  );
};

export default AdminUserProfileDialog;
