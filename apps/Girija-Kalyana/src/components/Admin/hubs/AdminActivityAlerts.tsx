import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TablePagination,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  CheckCircleOutline,
  DeleteOutline,
  DoneAll,
  NotificationsNoneOutlined,
  OpenInNew,
  Search as SearchIcon,
} from "@mui/icons-material";
import { SANGAM_TOKENS } from "../../../theme/theme";
import { getRelativeTime } from "../../../utils/common/date";
import {
  AdminNotificationItem,
  useAdminNotifications,
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
} from "../../api/Admin";

const CATEGORY_OPTIONS = [
  { value: "all", label: "All Categories" },
  { value: "users", label: "Users" },
  { value: "payments", label: "Payments" },
  { value: "verification", label: "Verification" },
  { value: "promoters", label: "Promoters" },
];

const STATUS_OPTIONS: Array<{ value: "all" | "unread" | "read"; label: string }> = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
];

const getCategoryBadgeStyle = (category: string) => {
  switch (category) {
    case "payments":
      return {
        bg: SANGAM_TOKENS.champagneSoft,
        color: SANGAM_TOKENS.champagneText,
        border: SANGAM_TOKENS.champagneGold,
      };
    case "verification":
      return {
        bg: SANGAM_TOKENS.sindoorTint,
        color: SANGAM_TOKENS.sindoorRose,
        border: "#EAB4BF",
      };
    case "users":
      return {
        bg: SANGAM_TOKENS.tulsiTint,
        color: SANGAM_TOKENS.tulsiJade,
        border: "#B7E1D1",
      };
    default:
      return {
        bg: SANGAM_TOKENS.sandSoft,
        color: SANGAM_TOKENS.midnightInk,
        border: SANGAM_TOKENS.sandBorder,
      };
  }
};

const AdminActivityAlerts: React.FC = () => {
  const navigate = useNavigate();
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<"all" | "unread" | "read">("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(15);

  const { data, isLoading, isFetching } = useAdminNotifications({
    page,
    pageSize,
    category,
    status,
    search,
  });

  const { mutate: markRead, isPending: isMarkingOne } = useMarkNotificationRead();
  const { mutate: markAllRead, isPending: isMarkingAll } = useMarkAllNotificationsRead();
  const { mutate: deleteAlert, isPending: isDeleting } = useDeleteNotification();

  const notifications: AdminNotificationItem[] = data?.notifications || [];
  const totalRecords: number = data?.totalRecords ?? notifications.length;
  const unreadCount: number = Number(data?.unreadCount ?? 0);

  const handleOpenItem = (item: AdminNotificationItem) => {
    if (!item.is_read) {
      markRead(item._id);
    }
    if (item.action_route) {
      navigate(item.action_route);
    }
  };

  return (
    <Box sx={{ width: "100%", maxWidth: "100%", overflowX: "clip" }}>
      {/* Filter Toolbar */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.75, sm: 2 },
          mb: 2,
          borderRadius: "14px",
          backgroundColor: SANGAM_TOKENS.card,
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
        }}
      >
        <Stack spacing={1.5}>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "stretch", sm: "center" },
              gap: 1.5,
            }}
          >
            <TextField
              size="small"
              placeholder="Search alerts by member name, reg no, or message..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              sx={{ width: { xs: "100%", sm: 340 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />

            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
              <Chip
                label={`${unreadCount} Unread`}
                size="small"
                sx={{
                  fontWeight: 700,
                  backgroundColor: unreadCount > 0 ? SANGAM_TOKENS.sindoorTint : SANGAM_TOKENS.sandSoft,
                  color: unreadCount > 0 ? SANGAM_TOKENS.sindoorRose : SANGAM_TOKENS.inkMuted,
                }}
              />
              <Button
                variant="contained"
                size="small"
                startIcon={<DoneAll />}
                disabled={unreadCount === 0 || isMarkingAll}
                onClick={() => markAllRead(category !== "all" ? { category } : undefined)}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: "10px",
                  backgroundColor: SANGAM_TOKENS.midnightInk,
                  "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
                }}
              >
                {isMarkingAll ? "Marking..." : "Mark All Read"}
              </Button>
            </Box>
          </Box>

          <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 1 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
              {CATEGORY_OPTIONS.map((opt) => {
                const selected = category === opt.value;
                return (
                  <Chip
                    key={opt.value}
                    label={opt.label}
                    clickable
                    onClick={() => {
                      setCategory(opt.value);
                      setPage(0);
                    }}
                    sx={{
                      fontWeight: selected ? 700 : 500,
                      borderRadius: "8px",
                      backgroundColor: selected ? SANGAM_TOKENS.midnightInk : SANGAM_TOKENS.parchment,
                      color: selected ? "#FFFFFF" : SANGAM_TOKENS.inkPrimary,
                      border: `1px solid ${selected ? SANGAM_TOKENS.midnightInk : SANGAM_TOKENS.sandBorder}`,
                      "&:hover": {
                        backgroundColor: selected ? SANGAM_TOKENS.midnightLight : SANGAM_TOKENS.sandSoft,
                      },
                    }}
                  />
                );
              })}
            </Box>

            <Box sx={{ display: "flex", gap: 0.75 }}>
              {STATUS_OPTIONS.map((opt) => {
                const selected = status === opt.value;
                return (
                  <Chip
                    key={opt.value}
                    label={opt.label}
                    clickable
                    size="small"
                    onClick={() => {
                      setStatus(opt.value);
                      setPage(0);
                    }}
                    sx={{
                      fontWeight: selected ? 700 : 500,
                      borderRadius: "8px",
                      backgroundColor: selected ? SANGAM_TOKENS.champagneSoft : SANGAM_TOKENS.card,
                      color: selected ? SANGAM_TOKENS.champagneText : SANGAM_TOKENS.inkMuted,
                      border: `1px solid ${selected ? SANGAM_TOKENS.champagneGold : SANGAM_TOKENS.sandBorder}`,
                    }}
                  />
                );
              })}
            </Box>
          </Box>
        </Stack>
      </Paper>

      {/* Alert List */}
      {isLoading ? (
        <Paper
          elevation={0}
          sx={{
            p: 5,
            borderRadius: "14px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <CircularProgress size={30} sx={{ color: SANGAM_TOKENS.midnightInk }} />
        </Paper>
      ) : notifications.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 5,
            borderRadius: "14px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            textAlign: "center",
            backgroundColor: SANGAM_TOKENS.card,
          }}
        >
          <NotificationsNoneOutlined sx={{ fontSize: 40, color: SANGAM_TOKENS.inkMuted, mb: 1 }} />
          <Typography variant="h6" sx={{ color: SANGAM_TOKENS.midnightInk, fontWeight: 700 }}>
            No matching alerts
          </Typography>
          <Typography variant="body2" sx={{ color: SANGAM_TOKENS.inkMuted, mt: 0.5 }}>
            New member registrations, plan upgrades, QR/Cashfree payments, and photo verification events will appear here.
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={1.25} sx={{ opacity: isFetching ? 0.75 : 1, transition: "opacity 180ms ease" }}>
          {notifications.map((item) => {
            const badge = getCategoryBadgeStyle(item.category);
            return (
              <Card
                key={item._id}
                elevation={0}
                sx={{
                  p: { xs: 1.75, sm: 2.25 },
                  borderRadius: "14px",
                  backgroundColor: item.is_read ? SANGAM_TOKENS.card : "#FFFCF5",
                  border: `1px solid ${item.is_read ? SANGAM_TOKENS.sandBorder : SANGAM_TOKENS.champagneGold}`,
                  transition: "border-color 180ms ease",
                  "&:hover": {
                    borderColor: SANGAM_TOKENS.champagneGold,
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    justifyContent: "space-between",
                    alignItems: { xs: "flex-start", sm: "center" },
                    gap: 1.5,
                  }}
                >
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1, mb: 0.5 }}>
                      {!item.is_read && (
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            backgroundColor: SANGAM_TOKENS.sindoorRose,
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <Chip
                        size="small"
                        label={item.category || "system"}
                        sx={{
                          height: 22,
                          textTransform: "capitalize",
                          fontWeight: 700,
                          fontSize: "0.72rem",
                          backgroundColor: badge.bg,
                          color: badge.color,
                          border: `1px solid ${badge.border}`,
                        }}
                      />
                      {item.target_reg_no && (
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            color: SANGAM_TOKENS.midnightInk,
                            backgroundColor: SANGAM_TOKENS.sandSoft,
                            px: 1,
                            py: 0.25,
                            borderRadius: "6px",
                          }}
                        >
                          {item.target_reg_no}
                        </Typography>
                      )}
                      <Typography variant="caption" sx={{ color: SANGAM_TOKENS.inkMuted }}>
                        {item.createdAt ? getRelativeTime(item.createdAt) : "Just now"}
                      </Typography>
                    </Box>

                    <Typography
                      sx={{
                        fontWeight: item.is_read ? 600 : 700,
                        color: SANGAM_TOKENS.midnightInk,
                        fontSize: "0.96rem",
                      }}
                    >
                      {item.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: SANGAM_TOKENS.inkMuted,
                        mt: 0.25,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {item.message}
                    </Typography>
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexShrink: 0, flexWrap: "wrap" }}>
                    {item.action_route && (
                      <Button
                        size="small"
                        variant="outlined"
                        endIcon={<OpenInNew sx={{ fontSize: 15 }} />}
                        onClick={() => handleOpenItem(item)}
                        sx={{
                          textTransform: "none",
                          fontWeight: 600,
                          borderRadius: "8px",
                          borderColor: SANGAM_TOKENS.sandBorder,
                          color: SANGAM_TOKENS.midnightInk,
                          "&:hover": {
                            borderColor: SANGAM_TOKENS.champagneGold,
                            backgroundColor: SANGAM_TOKENS.champagneSoft,
                          },
                        }}
                      >
                        Open
                      </Button>
                    )}
                    {!item.is_read && (
                      <Tooltip title="Mark as read">
                        <IconButton
                          size="small"
                          disabled={isMarkingOne}
                          onClick={() => markRead(item._id)}
                          sx={{ color: SANGAM_TOKENS.tulsiJade }}
                        >
                          <CheckCircleOutline fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title="Delete alert">
                      <IconButton
                        size="small"
                        disabled={isDeleting}
                        onClick={() => deleteAlert(item._id)}
                        sx={{ color: SANGAM_TOKENS.sindoorRose }}
                      >
                        <DeleteOutline fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
              </Card>
            );
          })}
        </Stack>
      )}

      {totalRecords > 0 && (
        <Paper
          elevation={0}
          sx={{
            mt: 2,
            borderRadius: "14px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            backgroundColor: SANGAM_TOKENS.card,
          }}
        >
          <TablePagination
            component="div"
            count={totalRecords}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={pageSize}
            onRowsPerPageChange={(e) => {
              setPageSize(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[10, 15, 25, 50]}
          />
        </Paper>
      )}
    </Box>
  );
};

export default AdminActivityAlerts;
