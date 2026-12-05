import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Pagination,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Tune } from "@mui/icons-material";
import { useNavigate, useOutletContext } from "react-router-dom";
import { toast } from "../../../utils/toast";
import {
  useGetAllUsersProfiles,
  useGetMemberDetails,
  useSwipeLikeAction,
  useUserInteractionSets,
} from "../../api/User";
import TokenService from "../../token/tokenService";
import ProfileDialog from "../ProfileDialog/ProfileDialog";
import GenderFilter from "../../../utils/Filters/GenderFilter";
import { LoadingTextSpinner } from "../../../utils/common";
import UserCard from "../../common/UserCard";
import DiscoveryFilterSheet from "../../common/DiscoveryFilterSheet";
import useStore, { countActiveDiscoveryFilters } from "../../../store";
import { matchesDiscoveryFilters } from "../../../utils/compatibility";
import { resolveMembershipStatus } from "../../../utils/membership";
import { triggerHaptic } from "../../../utils/haptics";
import { SANGAM_TOKENS } from "../../../theme/theme";
import type { UserLayoutContext } from "../User/UserNavBar";

const ITEMS_PER_PAGE = 12;
const EMPTY_IDS: string[] = [];

const getRegNo = (profile: any): string =>
  String(profile?.registration_no || profile?.ref_no || "").trim();

const ViewAll = () => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const navigate = useNavigate();
  const outletCtx = useOutletContext<UserLayoutContext | null>();
  const registerNo = TokenService.getRegistrationNo();
  const regKey = String(registerNo || "").trim();

  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const discoveryFilters = useStore((s) => s.discoveryFilters);
  const resetDiscoveryFilters = useStore((s) => s.resetDiscoveryFilters);
  const shortlistedIds = useStore((s) =>
    regKey ? s.shortlistedIdsByUser[regKey] ?? EMPTY_IDS : EMPTY_IDS
  );
  const passedIds = useStore((s) =>
    regKey ? s.passedIdsByUser[regKey] ?? EMPTY_IDS : EMPTY_IDS
  );
  const markPassed = useStore((s) => s.markPassed);
  const toggleShortlist = useStore((s) => s.toggleShortlist);

  const { data: viewerProfile } = useGetMemberDetails(registerNo);
  const { data: interactionSets } = useUserInteractionSets(registerNo);
  const { mutateAsync: swipeLikeAsync, isPending: isLikePending } = useSwipeLikeAction();

  const {
    mutate: fetchProfiles,
    data,
    isPending: isLoading,
    isError,
  } = useGetAllUsersProfiles();

  const membership = useMemo(
    () => resolveMembershipStatus(viewerProfile, TokenService.getRole()),
    [viewerProfile]
  );

  const handleStatusChange = useCallback((value: string) => {
    setSelectedStatus(value);
    setCurrentPage(1);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    discoveryFilters.city,
    discoveryFilters.nativeLocation,
    discoveryFilters.workLocation,
    discoveryFilters.workCountry,
    discoveryFilters.caste,
    discoveryFilters.education,
    discoveryFilters.maritalStatus,
    discoveryFilters.diet,
    discoveryFilters.verifiedOnly,
  ]);

  useEffect(() => {
    fetchProfiles({
      page: currentPage - 1,
      pageSize: ITEMS_PER_PAGE,
      gender: selectedStatus,
      city: discoveryFilters.city || undefined,
      nativeLocation: discoveryFilters.nativeLocation || undefined,
      workLocation: discoveryFilters.workLocation || undefined,
      workCountry: discoveryFilters.workCountry || undefined,
      caste: discoveryFilters.caste || undefined,
      education: discoveryFilters.education || undefined,
      maritalStatus: discoveryFilters.maritalStatus || undefined,
      diet: discoveryFilters.diet || undefined,
      verifiedOnly: discoveryFilters.verifiedOnly || undefined,
    });
  }, [
    currentPage,
    selectedStatus,
    discoveryFilters.city,
    discoveryFilters.nativeLocation,
    discoveryFilters.workLocation,
    discoveryFilters.workCountry,
    discoveryFilters.caste,
    discoveryFilters.education,
    discoveryFilters.maritalStatus,
    discoveryFilters.diet,
    discoveryFilters.verifiedOnly,
    fetchProfiles,
  ]);

  const activeFilterCount = countActiveDiscoveryFilters(discoveryFilters);
  const passedSet = useMemo(() => new Set(passedIds), [passedIds]);
  const sentSet = useMemo(() => new Set(interactionSets?.sentRecipientIds || []), [interactionSets]);
  const connectedSet = useMemo(() => new Set(interactionSets?.connectedIds || []), [interactionSets]);
  const receivedSet = useMemo(() => new Set(interactionSets?.receivedSenderIds || []), [interactionSets]);

  const filteredUsers = useMemo(() => {
    if (!Array.isArray(data?.content)) return [];
    return data.content.filter((user: any) => {
      const id = getRegNo(user);
      if (selectedStatus !== "all" && user.gender !== selectedStatus) return false;
      if (id && passedSet.has(id)) return false;
      return matchesDiscoveryFilters(user, discoveryFilters, shortlistedIds);
    });
  }, [data, selectedStatus, passedSet, discoveryFilters, shortlistedIds]);

  const totalPages = useMemo(() => {
    return data?.totalRecords ? Math.max(1, Math.ceil(data.totalRecords / ITEMS_PER_PAGE)) : 1;
  }, [data]);

  const handleOpenDialog = useCallback((user: any) => {
    setSelectedUser(user);
    setOpenDialog(true);
  }, []);

  const handleExplorePremium = useCallback(
    (msg?: string) => {
      if (outletCtx?.openExplorePremium) {
        outletCtx.openExplorePremium(msg);
      } else {
        navigate("/membership");
      }
    },
    [outletCtx, navigate]
  );

  const FilterFormBody = (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <TextField
        size="small"
        fullWidth
        label="Search Name / ID"
        placeholder="e.g., S6401 or name"
        value={draftFilters.search}
        onChange={(e) => setDraftFilters((p) => ({ ...p, search: e.target.value }))}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: "#722F43", fontSize: 18 }} />
            </InputAdornment>
          ),
        }}
      />

      <TextField
        select
        size="small"
        fullWidth
        label="Looking For"
        value={draftFilters.gender}
        onChange={(e) => setDraftFilters((p) => ({ ...p, gender: e.target.value }))}
      >
        <MenuItem value="all">All Profiles</MenuItem>
        <MenuItem value="Bride">Bride Profiles</MenuItem>
        <MenuItem value="BrideGroom">Groom Profiles</MenuItem>
      </TextField>

      <TextField
        size="small"
        fullWidth
        label="City / State"
        placeholder="e.g., Bangalore, Mysore"
        value={draftFilters.city}
        onChange={(e) => setDraftFilters((p) => ({ ...p, city: e.target.value }))}
      />

      <TextField
        size="small"
        fullWidth
        label="Community / Caste"
        placeholder="Any Caste"
        value={draftFilters.caste}
        onChange={(e) => setDraftFilters((p) => ({ ...p, caste: e.target.value }))}
      />

      <TextField
        size="small"
        fullWidth
        label="Education"
        placeholder="e.g., B.E, MBA, MBBS"
        value={draftFilters.education}
        onChange={(e) => setDraftFilters((p) => ({ ...p, education: e.target.value }))}
      />

      <FormControlLabel
        control={
          <Switch
            checked={draftFilters.verifiedOnly}
            onChange={(e) => setDraftFilters((p) => ({ ...p, verifiedOnly: e.target.checked }))}
            color="primary"
          />
        }
        label={
          <Typography variant="body2" sx={{ fontWeight: 600, color: "#292323" }}>
            Verified Photos Only
          </Typography>
        }
      />

      <Box sx={{ display: "flex", gap: 1.25, pt: 0.5 }}>
        <Button
          fullWidth
          variant="contained"
          onClick={() => applyFilters()}
          sx={{ borderRadius: "9999px", minHeight: 44 }}
        >
          Apply Filters
        </Button>
        <Button
          variant="outlined"
          onClick={resetFilters}
          aria-label="Reset filters"
          sx={{ borderRadius: "9999px", minHeight: 44, minWidth: 44, px: 1.5 }}
        >
          <ResetIcon fontSize="small" />
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ py: { xs: 1, sm: 2 }, width: "100%" }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 1.5,
          mb: 2.5,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: { xs: "1.45rem", sm: "1.85rem" },
              fontWeight: 700,
              color: SANGAM_TOKENS.inkPrimary,
            }}
          >
            Browse Profiles
          </Typography>
          <Typography sx={{ fontSize: "0.84rem", color: SANGAM_TOKENS.inkMuted }}>
            Explore verified brides and grooms across your community directory.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, flexWrap: "wrap" }}>
          <GenderFilter
            selectedStatus={selectedStatus}
            handleStatusChange={handleStatusChange}
          />
          <Badge
            badgeContent={activeFilterCount}
            color="error"
            sx={{ "& .MuiBadge-badge": { backgroundColor: SANGAM_TOKENS.sindoorRose } }}
          >
            <Button
              variant="outlined"
              startIcon={<Tune />}
              onClick={() => setFilterSheetOpen(true)}
              sx={{
                minHeight: 46,
                borderRadius: "12px",
                borderColor: SANGAM_TOKENS.sandBorder,
                backgroundColor: SANGAM_TOKENS.card,
                color: SANGAM_TOKENS.inkPrimary,
                fontWeight: 600,
              }}
            >
              Refine
            </Button>
          </Badge>
        </Box>
      </Box>

      {isLoading ? (
        <LoadingTextSpinner />
      ) : isError ? (
        <Paper
          elevation={0}
          sx={{
            p: 4,
            textAlign: "center",
            borderRadius: "16px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            backgroundColor: SANGAM_TOKENS.card,
          }}
        >
          <Typography variant="h6" sx={{ mb: 1 }}>
            Could not load profiles
          </Typography>
          <Button
            variant="contained"
            onClick={() => fetchProfiles({ page: currentPage - 1, pageSize: ITEMS_PER_PAGE })}
          >
            Retry
          </Button>
        </Paper>
      ) : filteredUsers.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 4,
            textAlign: "center",
            borderRadius: "16px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            backgroundColor: SANGAM_TOKENS.card,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
            No profiles match these criteria
          </Typography>
          <Typography sx={{ color: SANGAM_TOKENS.inkMuted, mb: 2 }}>
            Try changing the gender selector or resetting active filters.
          </Typography>
          {activeFilterCount > 0 && (
            <Button variant="contained" onClick={resetDiscoveryFilters}>
              Reset Filters
            </Button>
          )}
        </Paper>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              md: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(3, minmax(0, 1fr))",
              xl: "repeat(4, minmax(0, 1fr))",
            },
            gap: { xs: 1.75, sm: 2.25 },
            width: "100%",
          }}
        >
          {filteredUsers.map((user: any) => {
            const id = getRegNo(user);
            const status = connectedSet.has(id)
              ? "accepted"
              : sentSet.has(id)
              ? "pending"
              : "none";

            return (
              <UserCard
                key={user._id || id}
                profile={user}
                viewerProfile={viewerProfile}
                onViewMore={handleOpenDialog}
                onPass={(p) => {
                  const pId = getRegNo(p);
                  if (pId && regKey) {
                    triggerHaptic("pass");
                    markPassed(regKey, pId);
                    toast.info("Profile hidden from browse");
                  }
                }}
                onToggleShortlist={(p) => {
                  const pId = getRegNo(p);
                  if (pId && regKey) {
                    const active = toggleShortlist(regKey, pId);
                    triggerHaptic("light");
                    toast.success(active ? "Added to shortlist" : "Removed from shortlist");
                  }
                }}
                isShortlisted={shortlistedIds.includes(id)}
                onExpressInterest={async (p) => {
                  const pId = getRegNo(p);
                  if (!pId || !regKey) return;
                  if (membership.isFree) {
                    handleExplorePremium(
                      "Upgrade to Silver or Premium to express interest directly."
                    );
                    return;
                  }
                  try {
                    const res = await swipeLikeAsync({
                      selfRegNo: regKey,
                      targetRegNo: pId,
                      isIncomingPending: receivedSet.has(pId),
                    });
                    triggerHaptic("success");
                    toast.success(
                      res.matched ? "Mutual Match accepted!" : "Interest expressed!"
                    );
                  } catch {
                    toast.error("Failed to express interest.");
                  }
                }}
                interestStatus={status}
                isInterestBusy={isLikePending}
              />
            )}
          </Box>
          {FilterFormBody}
        </Paper>

        {/* Results Column */}
        <Box sx={{ minWidth: 0 }}>
          {activeFilterCount > 0 && (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2, alignItems: "center" }}>
              {filters.gender !== "all" && (
                <Chip
                  label={`Looking For: ${filters.gender === "Bride" ? "Bride" : "Groom"}`}
                  onDelete={() => {
                    const next = { ...filters, gender: "all" };
                    setDraftFilters(next);
                    applyFilters(next);
                  }}
                />
              )}
              {filters.city && (
                <Chip
                  label={`City: ${filters.city}`}
                  onDelete={() => {
                    const next = { ...filters, city: "" };
                    setDraftFilters(next);
                    applyFilters(next);
                  }}
                />
              )}
              {filters.caste && (
                <Chip
                  label={`Caste: ${filters.caste}`}
                  onDelete={() => {
                    const next = { ...filters, caste: "" };
                    setDraftFilters(next);
                    applyFilters(next);
                  }}
                />
              )}
              {filters.education && (
                <Chip
                  label={`Education: ${filters.education}`}
                  onDelete={() => {
                    const next = { ...filters, education: "" };
                    setDraftFilters(next);
                    applyFilters(next);
                  }}
                />
              )}
              {filters.verifiedOnly && (
                <Chip
                  label="Verified Photos Only"
                  onDelete={() => {
                    const next = { ...filters, verifiedOnly: false };
                    setDraftFilters(next);
                    applyFilters(next);
                  }}
                />
              )}
              <Button size="small" onClick={resetFilters} sx={{ color: "#722F43", fontWeight: 700 }}>
                Clear All
              </Button>
            </Box>
          )}

          {isLoading ? (
            <PageBlurLoader message="Loading member profiles..." />
          ) : profiles.length === 0 ? (
            <Box
              sx={{
                py: 7,
                px: 3,
                textAlign: "center",
                borderRadius: "18px",
                border: "1px dashed #C49A55",
                backgroundColor: "#FFFFFF",
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 700, color: "#292323", mb: 1 }}>
                No profiles match these filters
              </Typography>
              <Typography variant="body2" sx={{ color: "#77716E", mb: 2.5 }}>
                Try broadening your city, caste, or education criteria to view more members.
              </Typography>
              {activeFilterCount > 0 && (
                <Button variant="contained" onClick={resetFilters} sx={{ borderRadius: "9999px" }}>
                  Reset All Filters
                </Button>
              )}
            </Box>
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                  md: "repeat(3, minmax(0, 1fr))",
                },
                gap: { xs: 2, sm: 2.5 },
                width: "100%",
                alignItems: "stretch",
              }}
            >
              {profiles.map((user: any) => (
                <UserCard
                  key={user._id || user.registration_no}
                  profile={user}
                  onViewMore={handleOpenDialog}
                  showCancelButton={false}
                />
              ))}
            </Box>
          )}

          {totalPages > 1 && (
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: "center",
                justifyContent: "space-between",
                p: { xs: 2, sm: 2.5 },
                mt: 3.5,
                borderRadius: "16px",
                backgroundColor: "#FFFFFF",
                border: "1px solid #E8D8D0",
                gap: 2,
              }}
            >
              <Typography variant="body2" sx={{ color: "#77716E", fontWeight: 600 }}>
                Page <strong style={{ color: "#292323" }}>{currentPage}</strong> of{" "}
                <strong style={{ color: "#292323" }}>{totalPages}</strong> • Showing {startRecord}–{endRecord} of{" "}
                {totalRecords}
              </Typography>

              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={handlePageChange}
                shape="rounded"
                color="primary"
                siblingCount={0}
                boundaryCount={1}
                size="small"
              />
            </Box>
          )}
        </Box>
      </Box>

      {/* Mobile Filter Bottom Sheet */}
      <Drawer
        anchor="bottom"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: "20px 20px 0 0",
            backgroundColor: "#FAF6F0",
            p: 2.5,
            maxHeight: "85vh",
          },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Typography
            variant="h6"
            sx={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, color: "#722F43" }}
          >
            Filter Profiles
          </Typography>
          <IconButton onClick={() => setFilterDrawerOpen(false)} aria-label="Close filters">
            <CloseIcon />
          </IconButton>
        </Box>
        {FilterFormBody}
      </Drawer>

      {totalPages > 1 && (
        <Box display="flex" justifyContent="center" my={3}>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={(_, page) => {
              setCurrentPage(page);
              window.scrollTo({ top: 0, left: 0, behavior: "auto" });
            }}
            color="primary"
            shape="rounded"
            size={isSmallScreen ? "small" : "medium"}
          />
        </Box>
      )}

      <DiscoveryFilterSheet
        open={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        totalMatching={filteredUsers.length}
      />

      {selectedUser && (
        <ProfileDialog
          openDialog={openDialog}
          setOpenDialog={setOpenDialog}
          selectedUser={selectedUser}
          onExplorePremium={handleExplorePremium}
        />
      )}
    </Box>
  );
};

export default ViewAll;
