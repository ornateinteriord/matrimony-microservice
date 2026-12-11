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
import { BookmarkBorder, Replay, Tune } from "@mui/icons-material";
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
import TabContentSkeleton from "../../common/TabContentSkeleton";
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
  const seenSavedCount = useStore((s) =>
    regKey ? s.seenShortlistCountByUser[regKey] ?? 0 : 0
  );
  const unseenSavedCount = Math.max(0, shortlistedIds.length - seenSavedCount);
  const passedIds = useStore((s) =>
    regKey ? s.passedIdsByUser[regKey] ?? EMPTY_IDS : EMPTY_IDS
  );
  const markPassed = useStore((s) => s.markPassed);
  const clearPassed = useStore((s) => s.clearPassed);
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
    const timer = setTimeout(() => {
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
    }, 250);
    return () => clearTimeout(timer);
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
            badgeContent={unseenSavedCount}
            color="secondary"
            sx={{
              "& .MuiBadge-badge": {
                backgroundColor: SANGAM_TOKENS.champagneGold,
                color: SANGAM_TOKENS.inkPrimary,
                fontWeight: 700,
              },
            }}
          >
            <Button
              variant="outlined"
              startIcon={<BookmarkBorder />}
              onClick={() => navigate("/user/saved")}
              sx={{
                minHeight: 46,
                borderRadius: "12px",
                borderColor: SANGAM_TOKENS.sandBorder,
                backgroundColor: SANGAM_TOKENS.card,
                color: SANGAM_TOKENS.inkPrimary,
                fontWeight: 600,
              }}
            >
              Saved
            </Button>
          </Badge>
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
        <TabContentSkeleton count={6} />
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
            Try changing the gender selector, resetting active filters, or restoring passed profiles.
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25, justifyContent: "center" }}>
            <Button
              variant="contained"
              startIcon={<Replay />}
              onClick={() => {
                if (regKey) clearPassed(regKey);
                setCurrentPage(1);
                toast.success("All passed profiles have been restored.");
              }}
              sx={{ backgroundColor: SANGAM_TOKENS.midnightInk }}
            >
              {passedIds.length > 0
                ? `Rollback All Profiles (${passedIds.length})`
                : "Rollback All Profiles"}
            </Button>
            {activeFilterCount > 0 && (
              <Button variant="outlined" onClick={resetDiscoveryFilters}>
                Reset Filters
              </Button>
            )}
          </Box>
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
            );
          })}
        </Box>
      )}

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
