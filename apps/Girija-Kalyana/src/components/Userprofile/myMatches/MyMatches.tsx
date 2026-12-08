import { useCallback, useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Chip,
  Pagination,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  BookmarkBorder,
  GridViewRounded,
  Replay,
  StyleRounded,
  Tune,
} from "@mui/icons-material";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useNavigate, useOutletContext } from "react-router-dom";
import { toast } from "../../../utils/toast";
import TokenService from "../../token/tokenService";
import {
  fetchMyMatchesPage,
  useGetMemberDetails,
  useSwipeLikeAction,
  useUserInteractionSets,
} from "../../api/User";
import ProfileDialog from "../ProfileDialog/ProfileDialog";
import TabContentSkeleton from "../../common/TabContentSkeleton";
import UserCard from "../../common/UserCard";
import MatchSwipeDeck from "../../common/MatchSwipeDeck";
import DiscoveryFilterSheet from "../../common/DiscoveryFilterSheet";
import ProfileCompletionCard from "../../common/ProfileCompletionCard";
import useStore, { countActiveDiscoveryFilters } from "../../../store";
import { matchesDiscoveryFilters } from "../../../utils/compatibility";
import { resolveMembershipStatus } from "../../../utils/membership";
import { triggerHaptic } from "../../../utils/haptics";
import { SANGAM_TOKENS } from "../../../theme/theme";
import type { UserLayoutContext } from "../User/UserNavBar";

const ITEMS_PER_PAGE = 18;
const EMPTY_IDS: string[] = [];

const getRegNo = (profile: any): string =>
  String(profile?.registration_no || profile?.ref_no || "").trim();

const MyMatches = () => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const navigate = useNavigate();
  const outletCtx = useOutletContext<UserLayoutContext | null>();
  const registerNo = TokenService.getRegistrationNo();
  const regKey = String(registerNo || "").trim();

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [stripDismissed, setStripDismissed] = useState(false);

  const discoveryViewMode = useStore((s) => s.discoveryViewMode);
  const setDiscoveryViewMode = useStore((s) => s.setDiscoveryViewMode);
  const discoveryFilters = useStore((s) => s.discoveryFilters);
  const resetDiscoveryFilters = useStore((s) => s.resetDiscoveryFilters);
  const passedIds = useStore((s) =>
    regKey ? s.passedIdsByUser[regKey] ?? EMPTY_IDS : EMPTY_IDS
  );
  const shortlistedIds = useStore((s) =>
    regKey ? s.shortlistedIdsByUser[regKey] ?? EMPTY_IDS : EMPTY_IDS
  );
  const seenSavedCount = useStore((s) =>
    regKey ? s.seenShortlistCountByUser[regKey] ?? 0 : 0
  );
  const unseenSavedCount = Math.max(0, shortlistedIds.length - seenSavedCount);
  const markPassed = useStore((s) => s.markPassed);
  const clearPassed = useStore((s) => s.clearPassed);
  const toggleShortlist = useStore((s) => s.toggleShortlist);
  const pushUndo = useStore((s) => s.pushUndo);

  const { data: viewerProfile } = useGetMemberDetails(registerNo);
  const { data: interactionSets } = useUserInteractionSets(registerNo);
  const { mutateAsync: swipeLikeAsync, isPending: isLikePending } = useSwipeLikeAction();

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["myMatches", currentPage],
    queryFn: () =>
      fetchMyMatchesPage({ page: currentPage - 1, pageSize: ITEMS_PER_PAGE }),
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    placeholderData: keepPreviousData,
  });

  const membership = useMemo(
    () => resolveMembershipStatus(viewerProfile, TokenService.getRole()),
    [viewerProfile]
  );

  const activeFilterCount = countActiveDiscoveryFilters(discoveryFilters);

  const actedOnSet = useMemo(
    () => new Set(interactionSets?.actedOnIds || []),
    [interactionSets]
  );
  const passedSet = useMemo(() => new Set(passedIds), [passedIds]);
  const receivedSet = useMemo(
    () => new Set(interactionSets?.receivedSenderIds || []),
    [interactionSets]
  );
  const sentSet = useMemo(
    () => new Set(interactionSets?.sentRecipientIds || []),
    [interactionSets]
  );
  const connectedSet = useMemo(
    () => new Set(interactionSets?.connectedIds || []),
    [interactionSets]
  );

  const rawProfiles = useMemo(
    () => (Array.isArray(data?.content) ? data.content : []),
    [data]
  );

  const deckProfiles = useMemo(() => {
    return rawProfiles.filter((candidate: any) => {
      const id = getRegNo(candidate);
      if (!id) return false;
      if (actedOnSet.has(id) || passedSet.has(id)) return false;
      return matchesDiscoveryFilters(candidate, discoveryFilters, shortlistedIds);
    });
  }, [rawProfiles, actedOnSet, passedSet, discoveryFilters, shortlistedIds]);

  const gridProfiles = useMemo(() => {
    return rawProfiles.filter((candidate: any) => {
      const id = getRegNo(candidate);
      if (!id || passedSet.has(id)) return false;
      return matchesDiscoveryFilters(candidate, discoveryFilters, shortlistedIds);
    });
  }, [rawProfiles, passedSet, discoveryFilters, shortlistedIds]);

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

  const handleGridPass = useCallback(
    (profile: any) => {
      const id = getRegNo(profile);
      if (!id || !regKey) return;
      triggerHaptic("pass");
      markPassed(regKey, id);
      pushUndo({ userRegNo: regKey, targetRegNo: id, action: "pass", profile });
      toast.info("Profile passed");
    },
    [regKey, markPassed, pushUndo]
  );

  const handleGridExpressInterest = useCallback(
    async (profile: any) => {
      const id = getRegNo(profile);
      if (!id || !regKey) return;
      if (membership.isFree) {
        handleExplorePremium(
          "Upgrade to Silver or Premium to express interest and connect directly."
        );
        return;
      }
      try {
        const res = await swipeLikeAsync({
          selfRegNo: regKey,
          targetRegNo: id,
          isIncomingPending: receivedSet.has(id),
        });
        triggerHaptic("success");
        toast.success(
          res.matched
            ? "Mutual Match! Connection accepted."
            : "Interest expressed successfully!"
        );
      } catch {
        toast.error("Could not send interest right now.");
      }
    },
    [regKey, membership.isFree, handleExplorePremium, swipeLikeAsync, receivedSet]
  );

  const handleGridToggleShortlist = useCallback(
    (profile: any) => {
      const id = getRegNo(profile);
      if (!id || !regKey) return;
      const active = toggleShortlist(regKey, id);
      triggerHaptic("light");
      toast.success(active ? "Added to shortlist" : "Removed from shortlist");
    },
    [regKey, toggleShortlist]
  );

  return (
    <Box sx={{ py: { xs: 0.5, sm: 2 }, width: "100%" }}>
      {/* Discovery Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: {
            xs: discoveryViewMode === "deck" ? "row" : "column",
            sm: "row",
          },
          justifyContent: "space-between",
          alignItems: {
            xs: discoveryViewMode === "deck" ? "center" : "stretch",
            sm: "center",
          },
          gap: { xs: 1, sm: 1.5 },
          mb: { xs: discoveryViewMode === "deck" ? 1 : 2, sm: 2 },
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: { xs: discoveryViewMode === "deck" ? "1.22rem" : "1.45rem", sm: "1.85rem" },
              fontWeight: 700,
              color: SANGAM_TOKENS.inkPrimary,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {discoveryViewMode === "deck" && isSmallScreen ? "Discover" : "Discover Matches"}
          </Typography>
          <Typography
            sx={{
              display: { xs: discoveryViewMode === "deck" ? "none" : "block", sm: "block" },
              fontSize: "0.84rem",
              color: SANGAM_TOKENS.inkMuted,
            }}
          >
            {discoveryViewMode === "deck"
              ? "Swipe right to express interest, left to pass, or tap for bio-data."
              : "Browse tailored recommendations matched to your partner preferences."}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 0.75, flexShrink: 0, flexWrap: "wrap" }}>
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
              size="small"
              startIcon={<BookmarkBorder />}
              onClick={() => navigate("/user/saved")}
              sx={{
                minHeight: { xs: 36, sm: 40 },
                px: { xs: 1.1, sm: 1.5 },
                borderRadius: "10px",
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
              size="small"
              startIcon={<Tune />}
              onClick={() => setFilterSheetOpen(true)}
              sx={{
                minHeight: { xs: 36, sm: 40 },
                px: { xs: 1.25, sm: 1.75 },
                borderRadius: "10px",
                borderColor: SANGAM_TOKENS.sandBorder,
                backgroundColor: SANGAM_TOKENS.card,
                color: SANGAM_TOKENS.inkPrimary,
                fontWeight: 600,
              }}
            >
              Filters
            </Button>
          </Badge>

          <ToggleButtonGroup
            value={discoveryViewMode}
            exclusive
            size="small"
            aria-label="Discovery view mode"
            onChange={(_, val) => {
              if (val) setDiscoveryViewMode(val);
            }}
            sx={{
              backgroundColor: SANGAM_TOKENS.card,
              border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
              borderRadius: "10px",
              "& .MuiToggleButton-root": {
                border: "none",
                px: { xs: 1, sm: 1.5 },
                minHeight: { xs: 34, sm: 38 },
                fontSize: { xs: "0.78rem", sm: "0.85rem" },
                fontWeight: 600,
                textTransform: "none",
                color: SANGAM_TOKENS.inkMuted,
                "&.Mui-selected": {
                  backgroundColor: SANGAM_TOKENS.midnightInk,
                  color: "#FFFFFF",
                  "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
                },
              },
            }}
          >
            <ToggleButton value="deck" aria-label="Swipe deck mode">
              <StyleRounded sx={{ fontSize: 16, mr: 0.4 }} />
              Deck
            </ToggleButton>
            <ToggleButton value="grid" aria-label="Grid browse mode">
              <GridViewRounded sx={{ fontSize: 16, mr: 0.4 }} />
              Grid
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Box>

      {/* Active filter summary pills */}
      {activeFilterCount > 0 && (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.8, mb: 1.5, alignItems: "center" }}>
          <Chip
            label={`${activeFilterCount} filter(s) active`}
            size="small"
            onDelete={resetDiscoveryFilters}
            sx={{
              backgroundColor: SANGAM_TOKENS.sindoorTint,
              color: SANGAM_TOKENS.sindoorRose,
              fontWeight: 700,
            }}
          />
        </Box>
      )}

      {/* Slim Profile Completion Strip */}
      {!stripDismissed && viewerProfile && (
        <ProfileCompletionCard
          userProfile={viewerProfile}
          variant="strip"
          onDismiss={() => setStripDismissed(true)}
        />
      )}

      {/* Main Discovery Mode */}
      {discoveryViewMode === "deck" ? (
        <MatchSwipeDeck
          profiles={deckProfiles}
          viewerProfile={viewerProfile}
          selfRegNo={registerNo}
          receivedSenderIds={interactionSets?.receivedSenderIds || []}
          isLoading={isLoading}
          isError={isError}
          errorMessage={(error as any)?.message}
          onRetry={() => refetch()}
          onOpenBioData={handleOpenDialog}
          onOpenFilters={() => setFilterSheetOpen(true)}
          onExplorePremium={handleExplorePremium}
          hasActiveFilters={activeFilterCount > 0}
          onResetFilters={resetDiscoveryFilters}
          onSwitchToGrid={() => setDiscoveryViewMode("grid")}
          passedCount={passedIds.length}
          onClearPassed={() => {
            if (regKey) clearPassed(regKey);
            setCurrentPage(1);
          }}
          hasMorePages={currentPage < totalPages}
          onLoadNextPage={() => setCurrentPage((p) => p + 1)}
          onOpenSaved={() => navigate("/user/saved")}
          onNavigateAccepted={() => navigate("/user/myintrest")}
        />
      ) : isLoading ? (
        <TabContentSkeleton count={6} />
      ) : gridProfiles.length === 0 ? (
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
            No matches found for your current view
          </Typography>
          <Typography sx={{ color: SANGAM_TOKENS.inkMuted, mb: 2.5 }}>
            Restore passed profiles, adjust your filter preferences, or switch to Swipe Deck mode.
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25, justifyContent: "center" }}>
            {currentPage < totalPages && (
              <Button
                variant="contained"
                onClick={() => setCurrentPage((p) => p + 1)}
                sx={{ backgroundColor: SANGAM_TOKENS.sindoorRose }}
              >
                Load More Matches
              </Button>
            )}
            <Button
              variant={currentPage < totalPages ? "outlined" : "contained"}
              startIcon={<Replay />}
              onClick={() => {
                if (regKey) clearPassed(regKey);
                setCurrentPage(1);
                toast.success("All passed profiles have been restored.");
              }}
              sx={
                currentPage < totalPages
                  ? { borderColor: SANGAM_TOKENS.champagneGold, color: SANGAM_TOKENS.midnightInk }
                  : { backgroundColor: SANGAM_TOKENS.midnightInk }
              }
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
            <Button
              variant="text"
              onClick={() => setDiscoveryViewMode("deck")}
              sx={{ color: SANGAM_TOKENS.sindoorRose }}
            >
              Switch to Deck View
            </Button>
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
          {gridProfiles.map((user: any, idx: number) => {
            const id = getRegNo(user);
            const status = connectedSet.has(id)
              ? "accepted"
              : sentSet.has(id)
              ? "pending"
              : "none";

            return (
              <UserCard
                key={`${user._id || id}-${idx}`}
                profile={user}
                viewerProfile={viewerProfile}
                onViewMore={handleOpenDialog}
                onPass={handleGridPass}
                onExpressInterest={handleGridExpressInterest}
                onToggleShortlist={handleGridToggleShortlist}
                isShortlisted={shortlistedIds.includes(id)}
                interestStatus={status}
                isInterestBusy={isLikePending}
              />
            );
          })}
        </Box>
      )}

      {discoveryViewMode === "grid" && totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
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
        totalMatching={discoveryViewMode === "deck" ? deckProfiles.length : gridProfiles.length}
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

export default MyMatches;
