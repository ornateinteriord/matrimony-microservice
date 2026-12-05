import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  LinearProgress,
  Pagination,
  Paper,
  Skeleton,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Close as CloseIcon, SearchRounded } from "@mui/icons-material";
import { useNavigate, useOutletContext } from "react-router-dom";
import { toast } from "../../../utils/toast";
import {
  useGetMemberDetails,
  useGetSearchProfiles,
  useSwipeLikeAction,
  useUserInteractionSets,
} from "../../api/User";
import TokenService from "../../token/tokenService";
import ProfileDialog from "../ProfileDialog/ProfileDialog";
import UserCard from "../../common/UserCard";
import useStore from "../../../store";
import { resolveMembershipStatus } from "../../../utils/membership";
import { triggerHaptic } from "../../../utils/haptics";
import { SANGAM_TOKENS } from "../../../theme/theme";
import type { UserLayoutContext } from "../User/UserNavBar";

const ITEMS_PER_PAGE = 12;
const EMPTY_IDS: string[] = [];

const getRegNo = (profile: any): string =>
  String(profile?.registration_no || profile?.ref_no || "").trim();

const Search = () => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const navigate = useNavigate();
  const outletCtx = useOutletContext<UserLayoutContext | null>();
  const registerNo = TokenService.getRegistrationNo();
  const regKey = String(registerNo || "").trim();

  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [committedQuery, setCommittedQuery] = useState("");
  const debounceTimerRef = useRef<number | null>(null);

  const shortlistedIds = useStore((s) =>
    regKey ? s.shortlistedIdsByUser[regKey] ?? EMPTY_IDS : EMPTY_IDS
  );
  const toggleShortlist = useStore((s) => s.toggleShortlist);

  const { data: viewerProfile } = useGetMemberDetails(registerNo);
  const { data: interactionSets } = useUserInteractionSets(registerNo);
  const { mutateAsync: swipeLikeAsync, isPending: isLikePending } = useSwipeLikeAction();

  // Live 350ms debounced search for 2+ character queries; immediate cancel when cleared
  useEffect(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setCommittedQuery("");
      setCurrentPage(1);
      return;
    }

    if (trimmed.length >= 2) {
      debounceTimerRef.current = window.setTimeout(() => {
        setCurrentPage(1);
        setCommittedQuery(trimmed);
        debounceTimerRef.current = null;
      }, 350);
    }

    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchTerm]);

  const {
    data: rawResults,
    isFetching,
    isPlaceholderData,
    isError,
    refetch,
    isFetched,
  } = useGetSearchProfiles(committedQuery, false, {
    enabled: committedQuery.length > 0,
    limit: 60,
  });

  const results = useMemo(
    () => (committedQuery && Array.isArray(rawResults) ? rawResults : []),
    [committedQuery, rawResults]
  );
  const membership = useMemo(
    () => resolveMembershipStatus(viewerProfile, TokenService.getRole()),
    [viewerProfile]
  );

  const sentSet = useMemo(() => new Set(interactionSets?.sentRecipientIds || []), [interactionSets]);
  const connectedSet = useMemo(() => new Set(interactionSets?.connectedIds || []), [interactionSets]);
  const receivedSet = useMemo(() => new Set(interactionSets?.receivedSenderIds || []), [interactionSets]);

  const handleSearch = () => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setCurrentPage(1);
    if (trimmed === committedQuery) {
      refetch();
    } else {
      setCommittedQuery(trimmed);
    }
  };

  const handleClear = () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setSearchTerm("");
    setCommittedQuery("");
    setCurrentPage(1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const paginatedUsers = useMemo(() => {
    return results.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  }, [results, currentPage]);

  const showSkeleton = Boolean(committedQuery) && isFetching && paginatedUsers.length === 0;
  const showUpdatingBar = Boolean(committedQuery) && isFetching && paginatedUsers.length > 0;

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
      <Box sx={{ mb: 2.5 }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: { xs: "1.45rem", sm: "1.85rem" },
            fontWeight: 700,
            color: SANGAM_TOKENS.inkPrimary,
          }}
        >
          Search Profiles
        </Typography>
        <Typography sx={{ fontSize: "0.84rem", color: SANGAM_TOKENS.inkMuted }}>
          Find specific members by name, email address, or registration number.
        </Typography>
      </Box>

      {/* Search Bar */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.5, sm: 2 },
          mb: 3,
          borderRadius: "16px",
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          backgroundColor: SANGAM_TOKENS.card,
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          gap: 1.25,
          alignItems: "stretch",
        }}
      >
        <TextField
          size="medium"
          fullWidth
          variant="outlined"
          placeholder="Search by name, email, or registration number"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={handleKeyDown}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRounded sx={{ color: SANGAM_TOKENS.inkMuted }} />
              </InputAdornment>
            ),
            endAdornment: searchTerm ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  aria-label="Clear search"
                  onClick={handleClear}
                  sx={{ color: SANGAM_TOKENS.inkMuted }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : undefined,
          }}
        />
        <Button
          variant="contained"
          onClick={handleSearch}
          disabled={!searchTerm.trim()}
          startIcon={<SearchRounded />}
          sx={{
            minWidth: { sm: 148 },
            minHeight: 48,
            borderRadius: "12px",
            backgroundColor: SANGAM_TOKENS.midnightInk,
            fontWeight: 700,
            "&:hover": { backgroundColor: SANGAM_TOKENS.midnightLight },
          }}
        >
          Search
        </Button>
      </Paper>

      {showUpdatingBar && (
        <Box sx={{ mb: 2 }}>
          <LinearProgress
            sx={{
              height: 3,
              borderRadius: 2,
              backgroundColor: SANGAM_TOKENS.sandSoft,
              "& .MuiLinearProgress-bar": {
                backgroundColor: SANGAM_TOKENS.midnightInk,
              },
            }}
          />
        </Box>
      )}

      {showSkeleton && !isError ? (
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
          {Array.from({ length: 6 }).map((_, idx) => (
            <Paper
              key={idx}
              elevation={0}
              sx={{
                borderRadius: "16px",
                overflow: "hidden",
                border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                backgroundColor: SANGAM_TOKENS.card,
              }}
            >
              <Skeleton variant="rectangular" height={196} animation="wave" />
              <Box sx={{ p: 1.5, display: "flex", flexDirection: "column", gap: 1 }}>
                <Skeleton variant="text" width="70%" height={22} animation="wave" />
                <Skeleton variant="text" width="55%" height={18} animation="wave" />
                <Skeleton variant="rounded" width="100%" height={36} animation="wave" />
              </Box>
            </Paper>
          ))}
        </Box>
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
            Search could not complete
          </Typography>
          <Button variant="contained" onClick={handleSearch}>
            Try Again
          </Button>
        </Paper>
      ) : (
        <>
          {committedQuery && results.length > 0 && (
            <Typography
              sx={{
                fontSize: "0.84rem",
                fontWeight: 600,
                color: SANGAM_TOKENS.inkMuted,
                mb: 1.5,
              }}
            >
              Showing {paginatedUsers.length} of {results.length} profile{results.length === 1 ? "" : "s"} for &ldquo;{committedQuery}&rdquo;
            </Typography>
          )}

          {paginatedUsers.length > 0 && (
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
                opacity: isPlaceholderData ? 0.68 : 1,
                transition: "opacity 0.18s ease",
              }}
            >
              {paginatedUsers.map((user: any) => {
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
                        toast.error("Could not send interest.");
                      }
                    }}
                    interestStatus={status}
                    isInterestBusy={isLikePending}
                  />
                );
              })}
            </Box>
          )}

          {selectedUser && (
            <ProfileDialog
              openDialog={openDialog}
              setOpenDialog={setOpenDialog}
              selectedUser={selectedUser}
              onExplorePremium={handleExplorePremium}
            />
          )}

          {results.length > ITEMS_PER_PAGE && (
            <Box display="flex" justifyContent="center" my={3}>
              <Pagination
                count={Math.ceil(results.length / ITEMS_PER_PAGE)}
                page={currentPage}
                shape="rounded"
                onChange={(_, page) => {
                  setCurrentPage(page);
                  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
                }}
                color="primary"
                size={isSmallScreen ? "small" : "medium"}
              />
            </Box>
          )}

          {committedQuery && !isFetching && isFetched && paginatedUsers.length === 0 && (
            <Paper
              elevation={0}
              sx={{
                p: 4,
                mt: 2,
                textAlign: "center",
                borderRadius: "16px",
                border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                backgroundColor: SANGAM_TOKENS.card,
              }}
            >
              <Typography sx={{ color: SANGAM_TOKENS.inkPrimary, fontWeight: 700, mb: 0.5 }}>
                No profiles found matching &ldquo;{committedQuery}&rdquo;
              </Typography>
              <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.88rem" }}>
                Check the spelling or search using a different registration ID or name.
              </Typography>
            </Paper>
          )}

          {!committedQuery && !isFetching && (
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, sm: 4 },
                textAlign: "center",
                borderRadius: "16px",
                border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                backgroundColor: SANGAM_TOKENS.card,
              }}
            >
              <Typography sx={{ color: SANGAM_TOKENS.inkPrimary, fontWeight: 700, mb: 0.5 }}>
                Instant Directory Search
              </Typography>
              <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.88rem" }}>
                Start typing at least 2 characters (name, city, email, or registration ID) to see instant matches.
              </Typography>
            </Paper>
          )}
        </>
      )}
    </Box>
  );
};

export default Search;
