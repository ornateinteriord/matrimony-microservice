import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Paper,
  Typography,
} from "@mui/material";
import {
  BookmarkBorder,
  ExploreOutlined,
  FavoriteRounded,
} from "@mui/icons-material";
import { useQueries } from "@tanstack/react-query";
import { useNavigate, useOutletContext } from "react-router-dom";
import { toast } from "../../../utils/toast";
import { get } from "../../api/authHooks";
import TokenService from "../../token/tokenService";
import {
  useGetMemberDetails,
  useSwipeLikeAction,
  useUserInteractionSets,
} from "../../api/User";
import ProfileDialog from "../ProfileDialog/ProfileDialog";
import TabContentSkeleton from "../../common/TabContentSkeleton";
import UserCard from "../../common/UserCard";
import useStore from "../../../store";
import { resolveMembershipStatus } from "../../../utils/membership";
import { triggerHaptic } from "../../../utils/haptics";
import { SANGAM_TOKENS } from "../../../theme/theme";
import type { UserLayoutContext } from "../User/UserNavBar";

const EMPTY_IDS: string[] = [];

const getRegNo = (profile: any): string =>
  String(profile?.registration_no || profile?.ref_no || "").trim();

const SavedProfiles = () => {
  const navigate = useNavigate();
  const outletCtx = useOutletContext<UserLayoutContext | null>();
  const registerNo = TokenService.getRegistrationNo();
  const regKey = String(registerNo || "").trim();

  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [openDialog, setOpenDialog] = useState(false);

  const shortlistedIds = useStore((s) =>
    regKey ? s.shortlistedIdsByUser[regKey] ?? EMPTY_IDS : EMPTY_IDS
  );
  const toggleShortlist = useStore((s) => s.toggleShortlist);
  const markSavedSeen = useStore((s) => s.markSavedSeen);

  useEffect(() => {
    if (regKey) {
      markSavedSeen(regKey);
    }
  }, [regKey, shortlistedIds.length, markSavedSeen]);

  const { data: viewerProfile } = useGetMemberDetails(registerNo);
  const { data: interactionSets } = useUserInteractionSets(registerNo);
  const { mutateAsync: swipeLikeAsync, isPending: isLikePending } = useSwipeLikeAction();

  const membership = useMemo(
    () => resolveMembershipStatus(viewerProfile, TokenService.getRole()),
    [viewerProfile]
  );

  const profileQueries = useQueries({
    queries: shortlistedIds.map((id) => ({
      queryKey: ["userDetails", id],
      queryFn: async () => {
        const response = await get(`/api/user/profile/${id}`, undefined);
        if (response?.success && response?.data) {
          return response.data;
        }
        return null;
      },
      enabled: Boolean(id),
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: 1,
    })),
  });

  const isLoading =
    shortlistedIds.length > 0 && profileQueries.some((q) => q.isLoading);

  const savedProfiles = useMemo(() => {
    return profileQueries
      .map((q) => q.data)
      .filter((profile): profile is Record<string, any> => Boolean(profile && getRegNo(profile)));
  }, [profileQueries]);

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

  const handleExpressInterest = useCallback(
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

  const handleToggleShortlist = useCallback(
    (profile: any) => {
      const id = getRegNo(profile);
      if (!id || !regKey) return;
      const active = toggleShortlist(regKey, id);
      triggerHaptic("light");
      toast.success(active ? "Added to saved profiles" : "Removed from saved profiles");
    },
    [regKey, toggleShortlist]
  );

  return (
    <Box sx={{ py: { xs: 1, sm: 2 }, width: "100%" }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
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
            Saved Profiles ({shortlistedIds.length})
          </Typography>
          <Typography sx={{ fontSize: "0.84rem", color: SANGAM_TOKENS.inkMuted }}>
            Profiles you have bookmarked to review and connect with later.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button
            variant="outlined"
            startIcon={<FavoriteRounded />}
            onClick={() => navigate("/user/MyMatches")}
            sx={{
              borderRadius: "10px",
              borderColor: SANGAM_TOKENS.sandBorder,
              color: SANGAM_TOKENS.inkPrimary,
              fontWeight: 600,
            }}
          >
            Discover Matches
          </Button>
          <Button
            variant="outlined"
            startIcon={<ExploreOutlined />}
            onClick={() => navigate("/user/viewAll")}
            sx={{
              borderRadius: "10px",
              borderColor: SANGAM_TOKENS.sandBorder,
              color: SANGAM_TOKENS.inkPrimary,
              fontWeight: 600,
            }}
          >
            Browse All
          </Button>
        </Box>
      </Box>

      {isLoading ? (
        <TabContentSkeleton count={6} />
      ) : savedProfiles.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            textAlign: "center",
            borderRadius: "16px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            backgroundColor: SANGAM_TOKENS.card,
            maxWidth: 520,
            mx: "auto",
            my: 2,
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: "16px",
              backgroundColor: SANGAM_TOKENS.champagneSoft,
              color: SANGAM_TOKENS.champagneText,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mx: "auto",
              mb: 2,
            }}
          >
            <BookmarkBorder fontSize="large" />
          </Box>
          <Typography
            variant="h6"
            sx={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, mb: 1 }}
          >
            No Saved Profiles Yet
          </Typography>
          <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.92rem", mb: 3 }}>
            Tap the bookmark icon on any profile in Discover Matches, Browse All, or Search to save it here for quick access.
          </Typography>
          <Box sx={{ display: "flex", gap: 1.25, justifyContent: "center", flexWrap: "wrap" }}>
            <Button
              variant="contained"
              startIcon={<FavoriteRounded />}
              onClick={() => navigate("/user/MyMatches")}
              sx={{ backgroundColor: SANGAM_TOKENS.midnightInk }}
            >
              Discover Matches
            </Button>
            <Button
              variant="outlined"
              startIcon={<ExploreOutlined />}
              onClick={() => navigate("/user/viewAll")}
              sx={{ borderColor: SANGAM_TOKENS.sandBorder, color: SANGAM_TOKENS.inkPrimary }}
            >
              Browse All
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
          {savedProfiles.map((user: any, idx: number) => {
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
                onExpressInterest={handleExpressInterest}
                onToggleShortlist={handleToggleShortlist}
                isShortlisted={true}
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
    </Box>
  );
};

export default SavedProfiles;
