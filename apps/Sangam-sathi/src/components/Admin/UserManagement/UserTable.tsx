import React, { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { debounce } from "lodash";
import { useSearchParams } from "react-router-dom";
import PaginationDataTable from "../../common/PaginationDataTable";
import {
  TextField,
  Select,
  MenuItem,
  FormControl,
  Typography,
  Box,
  Stack,
  InputAdornment,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";
import { FaSearch } from "react-icons/fa";
import { getAllUserProfiles, UpgradeUserStatus, usePromoters, UserResetPassword } from "../../api/Admin";
import { toast } from "../../../utils/toast";
import { customStyles, getUserTableColumns } from "../../../utils/DataTableColumnsProvider";
import { LoadingTextSpinner } from "../../../utils/common";
import { SANGAM_TOKENS } from "../../../theme/theme";
import UserUpgradeDialog from "../userData/UserUpgradeDialog";
import AdminUserProfileDialog from "./AdminUserProfileDialog";

interface UserTableProps {
  embedded?: boolean;
}

const UserTable: React.FC<UserTableProps> = ({ embedded = false }) => {
  const [searchParams] = useSearchParams();
  const initialUserType = searchParams.get("userType") || "all";
  const initialStatus = searchParams.get("status") || "status";
  const initialPromoter = searchParams.get("promoter") || "all";
  const initialSearch = searchParams.get("search") || "";

  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 20 });
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(initialSearch);
  const [selectedUserType, setSelectedUserType] = useState(initialUserType);
  const [selectedStatus, setSelectedStatus] = useState(initialStatus);
  const [selectedPromoter, setSelectedPromoter] = useState(initialPromoter);
  const [updatingRegno, setUpdatingRegno] = useState<string | null>(null);

  const [viewUserRow, setViewUserRow] = useState<any>(null);
  const [upgradeUserRow, setUpgradeUserRow] = useState<any>(null);
  const [resetUserRow, setResetUserRow] = useState<any>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [tableData, setTableData] = useState<any>(null);
  const latestRequestIdRef = useRef(0);

  const {
    isPending: isLoading,
    isError,
    error,
    mutateAsync: fetchUsersAsync,
  } = getAllUserProfiles();

  const { data: promotersData = [] } = usePromoters("active");
  const upgradeUserMutation = UpgradeUserStatus();
  const { mutateAsync: resetPassword, isPending: isResetting } = UserResetPassword();

  const promoterOptions = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ id: string; label: string }> = [];
    for (const p of Array.isArray(promotersData) ? promotersData : []) {
      if (String(p?.status || "").trim().toLowerCase() !== "active") continue;
      const code = String(p?.promoter_id || "").trim();
      if (!code) continue;
      const key = code.toUpperCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const name = String(p?.promoter_name || "").trim();
      list.push({
        id: code,
        label: name ? `${code} — ${name}` : code,
      });
    }
    return list.sort((a, b) => a.label.localeCompare(b.label));
  }, [promotersData]);

  const loadUsers = useCallback(
    async (opts?: { page?: number; pageSize?: number; status?: string; userType?: string; promoterId?: string; search?: string }) => {
      const requestId = ++latestRequestIdRef.current;
      try {
        const res = await fetchUsersAsync({
          page: opts?.page ?? paginationModel.page,
          pageSize: opts?.pageSize ?? paginationModel.pageSize,
          status: opts?.status ?? selectedStatus,
          userType: opts?.userType ?? selectedUserType,
          promoterId: opts?.promoterId ?? selectedPromoter,
          search: opts?.search ?? debouncedSearchTerm,
        });
        if (requestId === latestRequestIdRef.current) {
          setTableData(res);
        }
      } catch {
        // Error toast handled by isError/error effect
      }
    },
    [fetchUsersAsync, paginationModel.page, paginationModel.pageSize, selectedStatus, selectedUserType, selectedPromoter, debouncedSearchTerm]
  );

  const debouncedSetSearch = useMemo(
    () =>
      debounce((nextSearch: string) => {
        setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
        setDebouncedSearchTerm(nextSearch);
      }, 400),
    []
  );

  useEffect(() => {
    return () => debouncedSetSearch.cancel();
  }, [debouncedSetSearch]);

  useEffect(() => {
    const qpSearch = searchParams.get("search");
    const qpType = searchParams.get("userType");
    const qpStatus = searchParams.get("status");
    const qpPromoter = searchParams.get("promoter");
    if (qpSearch !== null) {
      setSearchTerm(qpSearch);
      setDebouncedSearchTerm(qpSearch);
    }
    if (qpType) setSelectedUserType(qpType);
    if (qpStatus) setSelectedStatus(qpStatus);
    if (qpPromoter) setSelectedPromoter(qpPromoter);
  }, [searchParams]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers, upgradeUserMutation.isSuccess]);

  useEffect(() => {
    if (isError && error) {
      toast.error((error as any)?.message || "Failed to load users");
    }
  }, [isError, error]);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    debouncedSetSearch(value);
  };

  const handleStatusFilterChange = (nextStatus: string) => {
    debouncedSetSearch.cancel();
    setDebouncedSearchTerm(searchTerm);
    setSelectedStatus(nextStatus);
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };

  const handleUserTypeFilterChange = (nextType: string) => {
    debouncedSetSearch.cancel();
    setDebouncedSearchTerm(searchTerm);
    setSelectedUserType(nextType);
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };

  const handlePromoterFilterChange = (nextPromoter: string) => {
    debouncedSetSearch.cancel();
    setDebouncedSearchTerm(searchTerm);
    setSelectedPromoter(nextPromoter);
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    selectedStatus !== "status" ||
    selectedUserType !== "all" ||
    selectedPromoter !== "all";

  const handleClearFilters = () => {
    debouncedSetSearch.cancel();
    setSearchTerm("");
    setDebouncedSearchTerm("");
    setSelectedStatus("status");
    setSelectedUserType("all");
    setSelectedPromoter("all");
    setPaginationModel((prev) => (prev.page === 0 ? prev : { ...prev, page: 0 }));
  };

  const formatUserRole = useCallback((role?: string) => {
    if (!role) return "Free";
    if (role.toLowerCase() === "assistance") return "Assistance";
    return role.replace("User", "").replace(/^\w/, (c) => c.toUpperCase());
  }, []);

  const handleToggleStatus = useCallback(
    async (regno: string, currentStatus: string) => {
      if (!regno) return;
      const newStatus = (currentStatus || "").toLowerCase() === "active" ? "inactive" : "active";
      setUpdatingRegno(regno);
      try {
        await upgradeUserMutation.mutateAsync({
          regno,
          status: newStatus,
          isProfileUpdate: newStatus === "active",
        });
        loadUsers();
      } catch (err: any) {
        toast.error(err?.message || "Failed to update user status");
      } finally {
        setUpdatingRegno(null);
      }
    },
    [upgradeUserMutation, loadUsers]
  );

  const handleOpenResetDialog = useCallback((row: any) => {
    setResetUserRow(row);
    setNewPassword("");
    setConfirmPassword("");
  }, []);

  const handleConfirmResetPassword = async () => {
    if (!resetUserRow) return;
    if (!newPassword || newPassword !== confirmPassword) {
      toast.error("Passwords must match");
      return;
    }
    try {
      await resetPassword({
        regno: resetUserRow.registration_no || resetUserRow.ref_no,
        password: newPassword,
      });
      setResetUserRow(null);
    } catch {
      // handled by mutation toast
    }
  };

  const filteredUsers = useMemo(() => {
    const raw: any[] = tableData?.content || [];
    return raw.filter((user) => (user?.user_role || "").toLowerCase() !== "admin");
  }, [tableData]);

  const columns = useMemo(
    () =>
      getUserTableColumns(formatUserRole, {
        onViewProfile: (row) => setViewUserRow(row),
        onUpgrade: (row) => setUpgradeUserRow(row),
        onResetPassword: handleOpenResetDialog,
        onToggleStatus: handleToggleStatus,
        updatingRegno,
      }),
    [formatUserRole, handleOpenResetDialog, handleToggleStatus, updatingRegno]
  );

  return (
    <Box
      sx={{
        p: embedded ? 0 : { xs: 1.5, sm: 2.5 },
        fontFamily: "'Outfit', sans-serif",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      {!embedded && (
        <Typography
          variant="h4"
          fontWeight={700}
          sx={{
            fontFamily: "'Outfit', sans-serif",
            color: SANGAM_TOKENS.midnightInk,
            mb: 2.5,
          }}
        >
          All Users
        </Typography>
      )}

      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.75, sm: 2 },
          borderRadius: "14px",
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          backgroundColor: SANGAM_TOKENS.card,
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1.5}
          justifyContent="space-between"
          alignItems={{ xs: "stretch", md: "center" }}
        >
          <TextField
            size="small"
            fullWidth
            name="member-search"
            autoComplete="off"
            placeholder="Search by name, email, or registration no..."
            label="Search Member"
            variant="outlined"
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            sx={{ maxWidth: { md: 360 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <FaSearch color={SANGAM_TOKENS.inkMuted} />
                </InputAdornment>
              ),
            }}
          />

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} flexWrap="wrap" useFlexGap alignItems={{ sm: "center" }}>
            <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 160 } }}>
              <Select
                value={selectedStatus}
                onChange={(e) => handleStatusFilterChange(e.target.value)}
              >
                <MenuItem value="status">All Statuses</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="expires">Expired</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 170 } }}>
              <Select
                value={selectedUserType}
                onChange={(e) => handleUserTypeFilterChange(e.target.value)}
              >
                <MenuItem value="all">All Plans</MenuItem>
                <MenuItem value="premium">Premium Users</MenuItem>
                <MenuItem value="silver">Silver Users</MenuItem>
                <MenuItem value="Assistance">Assistance Users</MenuItem>
                <MenuItem value="free">Free Users</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 210 } }}>
              <Select
                value={selectedPromoter}
                displayEmpty
                MenuProps={{ PaperProps: { sx: { maxHeight: 320 } } }}
                onChange={(e) => handlePromoterFilterChange(e.target.value)}
              >
                <MenuItem value="all">All Promoters</MenuItem>
                <MenuItem value="__none__">Direct (No Promoter)</MenuItem>
                {selectedPromoter !== "all" &&
                  selectedPromoter !== "__none__" &&
                  !promoterOptions.some((p) => p.id === selectedPromoter) && (
                    <MenuItem value={selectedPromoter}>{selectedPromoter}</MenuItem>
                  )}
                {promoterOptions.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {hasActiveFilters && (
              <Button
                size="small"
                variant="outlined"
                onClick={handleClearFilters}
                sx={{
                  height: 40,
                  whiteSpace: "nowrap",
                  textTransform: "none",
                  fontWeight: 600,
                  borderRadius: "8px",
                  borderColor: SANGAM_TOKENS.sandBorder,
                  color: SANGAM_TOKENS.inkMuted,
                  "&:hover": {
                    borderColor: SANGAM_TOKENS.midnightInk,
                    color: SANGAM_TOKENS.midnightInk,
                    backgroundColor: SANGAM_TOKENS.sandSoft,
                  },
                }}
              >
                Clear
              </Button>
            )}
          </Stack>
        </Stack>
      </Paper>

      <PaginationDataTable
        columns={columns}
        data={filteredUsers}
        customStyles={customStyles}
        isLoading={isLoading}
        totalRows={tableData?.totalRecords ?? filteredUsers.length}
        paginationModel={paginationModel}
        setPaginationModel={setPaginationModel}
        rowsPerPageOptions={[10, 20, 50, 100]}
        noDataComponent={
          <Typography padding={3} textAlign="center" sx={{ color: SANGAM_TOKENS.inkMuted }}>
            No members found matching your filters.
          </Typography>
        }
        progressComponent={<LoadingTextSpinner />}
      />

      <AdminUserProfileDialog
        open={Boolean(viewUserRow)}
        onClose={() => setViewUserRow(null)}
        user={viewUserRow}
      />

      <UserUpgradeDialog
        open={Boolean(upgradeUserRow)}
        handleClose={() => {
          setUpgradeUserRow(null);
          loadUsers();
        }}
        defaultUserType={upgradeUserRow?.type_of_user || upgradeUserRow?.user_role}
        defaultAmountPaid={upgradeUserRow?.last_paid_amount ?? upgradeUserRow?.amount_paid}
        defaultEndDate={upgradeUserRow?.expiry_date}
        userId={upgradeUserRow?.registration_no}
        key={`inline-upgrade-${upgradeUserRow?.registration_no || "none"}`}
      />

      <Dialog
        open={Boolean(resetUserRow)}
        onClose={() => setResetUserRow(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "16px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: "'Outfit', sans-serif",
            fontWeight: 700,
            color: SANGAM_TOKENS.midnightInk,
          }}
        >
          Reset Password — {resetUserRow?.username || resetUserRow?.registration_no}
        </DialogTitle>
        <DialogContent>
          <TextField
            label="New Password"
            type="password"
            fullWidth
            margin="normal"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={isResetting}
          />
          <TextField
            label="Confirm Password"
            type="password"
            fullWidth
            margin="normal"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={isResetting}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setResetUserRow(null)}
            disabled={isResetting}
            variant="outlined"
            sx={{ borderColor: SANGAM_TOKENS.sandBorder, color: SANGAM_TOKENS.inkPrimary }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmResetPassword}
            variant="contained"
            disabled={isResetting || !newPassword || newPassword !== confirmPassword}
            sx={{
              backgroundColor: SANGAM_TOKENS.midnightInk,
              "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
            }}
          >
            {isResetting ? "Updating..." : "Update Password"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserTable;
