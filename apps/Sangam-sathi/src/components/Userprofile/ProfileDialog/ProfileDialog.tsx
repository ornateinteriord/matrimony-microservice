import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  Drawer,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Bookmark,
  BookmarkBorder,
  Close as CloseIcon,
  FavoriteRounded,
} from "@mui/icons-material";
import { toast } from "../../../utils/toast";
import { get } from "../../api/authHooks";
import TokenService from "../../token/tokenService";
import {
  useGetMemberDetails,
  useSwipeLikeAction,
  useUserInteractionSets,
} from "../../api/User";
import ProfileView from "../profile/ProfileView";
import ExplorePremiumSheet from "../../common/ExplorePremiumSheet";
import { resolveMembershipStatus } from "../../../utils/membership";
import { computeCompatibility } from "../../../utils/compatibility";
import { useBackDismiss } from "../../../hooks/usePlatformShell";
import { triggerHaptic } from "../../../utils/haptics";
import useStore from "../../../store";
import { SANGAM_TOKENS } from "../../../theme/theme";

interface ProfileDialogProps {
  openDialog: boolean;
  setOpenDialog: (open: boolean) => void;
  selectedUser: any;
  currentTab?: number;
  setCurrentTab?: (tab: number) => void;
  isLoading?: boolean;
  isRequestTab?: boolean;
  renderDialogContent?: any;
  onExplorePremium?: (contextMessage?: string) => void;
}

const EMPTY_IDS: string[] = [];

const ProfileDialog: React.FC<ProfileDialogProps> = ({
  openDialog,
  setOpenDialog,
  selectedUser,
  isLoading = false,
  isRequestTab = false,
  onExplorePremium,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [localInterestStatus, setLocalInterestStatus] = useState("none");
  const [isIncomingPending, setIsIncomingPending] = useState(false);
  const [isStatusLoading, setIsStatusLoading] = useState(false);
  const [internalPremiumOpen, setInternalPremiumOpen] = useState(false);

  const loggedInUserRole = TokenService.getRole();
  const loggedInUserId = TokenService.getRegistrationNo();
  const regKey = String(loggedInUserId || "").trim();
  const targetRegNo = String(
    selectedUser?.registration_no || selectedUser?.ref_no || ""
  ).trim();

  const { data: viewerProfile } = useGetMemberDetails(loggedInUserId);
  const { data: interactionSets } = useUserInteractionSets(loggedInUserId);
  const { mutateAsync: swipeLikeAsync, isPending: isLikePending } = useSwipeLikeAction();

  const shortlistedIds = useStore((s) =>
    regKey ? s.shortlistedIdsByUser[regKey] ?? EMPTY_IDS : EMPTY_IDS
  );
  const toggleShortlist = useStore((s) => s.toggleShortlist);
  const isShortlisted = Boolean(targetRegNo && shortlistedIds.includes(targetRegNo));

  const membership = useMemo(
    () => resolveMembershipStatus(viewerProfile, loggedInUserRole),
    [viewerProfile, loggedInUserRole]
  );

  const compat = useMemo(
    () => (selectedUser ? computeCompatibility(viewerProfile, selectedUser) : null),
    [viewerProfile, selectedUser]
  );

  useBackDismiss(Boolean(openDialog && !internalPremiumOpen), () => setOpenDialog(false));

  const fetchStatus = async () => {
    if (!loggedInUserRole || !loggedInUserId || !targetRegNo) {
      setLocalInterestStatus("none");
      setIsIncomingPending(false);
      setIsStatusLoading(false);
      return;
    }
    setIsStatusLoading(true);
    try {
      const response = await get(
        `/api/user/interest/status/${loggedInUserId}/${targetRegNo}`
      );
      const payload = response?.data;
      const status = payload?.status ?? "none";
      setLocalInterestStatus(status);
      setIsIncomingPending(status === "pending" && payload?.isSender === false);
    } catch (error) {
      console.error("Error fetching interest status:", error);
    } finally {
      setIsStatusLoading(false);
    }
  };

  useEffect(() => {
    if (openDialog && loggedInUserRole && loggedInUserId && targetRegNo) {
      fetchStatus();
    }
  }, [openDialog, loggedInUserRole, loggedInUserId, targetRegNo]);

  const handleSendInterest = async () => {
    if (!regKey || !targetRegNo) return;
    if (membership.isFree) {
      if (onExplorePremium) {
        setOpenDialog(false);
        onExplorePremium(
          "Upgrade to Silver or Premium to express interest and unlock verified contact details."
        );
      } else {
        setInternalPremiumOpen(true);
      }
      return;
    }

    try {
      const res = await swipeLikeAsync({
        selfRegNo: regKey,
        targetRegNo,
        isIncomingPending,
        message: "Expressed interest in you",
      });
      triggerHaptic("success");
      setLocalInterestStatus(res.status);
      toast.success(
        res.matched
          ? "Mutual Match! Connection accepted."
          : "Interest expressed successfully!"
      );
      fetchStatus();
    } catch (error: any) {
      const msg = error?.response?.data?.message || "";
      if (msg.toLowerCase().includes("already")) {
        toast.info("Interest already expressed to this user.");
      } else {
        toast.error("Failed to express interest. Please try again.");
      }
      fetchStatus();
    }
  };

  const handleToggleShortlist = () => {
    if (!regKey || !targetRegNo) return;
    const active = toggleShortlist(regKey, targetRegNo);
    triggerHaptic("light");
    toast.success(active ? "Added to shortlist" : "Removed from shortlist");
  };

  const isOwner = loggedInUserId === targetRegNo;

  const sheetBody = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        backgroundColor: SANGAM_TOKENS.parchment,
      }}
    >
      {/* Top Bar */}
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
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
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
            Matrimonial Bio-Data
          </Typography>
          {compat && !isOwner && (
            <Chip
              label={`${compat.score}% Match`}
              size="small"
              className="ss-tabular"
              sx={{
                backgroundColor: SANGAM_TOKENS.champagneSoft,
                color: SANGAM_TOKENS.champagneText,
                fontWeight: 800,
                fontSize: "0.72rem",
              }}
            />
          )}
        </Box>

        <IconButton
          onClick={() => setOpenDialog(false)}
          aria-label="Close Profile"
          sx={{
            backgroundColor: SANGAM_TOKENS.parchment,
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            color: SANGAM_TOKENS.inkPrimary,
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Scrollable Bio-Data Body */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          p: { xs: 1.5, sm: 3 },
        }}
      >
        <ProfileView
          userProfile={selectedUser}
          isOwner={isOwner}
          onSendInterest={
            !isRequestTab && !isOwner ? handleSendInterest : undefined
          }
          interestStatus={localInterestStatus}
          isInterestLoading={isLoading || isStatusLoading || isLikePending}
        />
      </Box>

      {/* Sticky Thumb-Zone Action Footer */}
      {!isOwner && !isRequestTab && (
        <Box
          sx={{
            px: { xs: 2, sm: 3 },
            py: 1.5,
            pb: { xs: "calc(14px + env(safe-area-inset-bottom, 0px))", sm: 1.75 },
            backgroundColor: SANGAM_TOKENS.card,
            borderTop: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            flexShrink: 0,
          }}
        >
          <Button
            variant="outlined"
            startIcon={isShortlisted ? <Bookmark /> : <BookmarkBorder />}
            onClick={handleToggleShortlist}
            sx={{
              minHeight: 46,
              borderRadius: "12px",
              borderColor: isShortlisted
                ? SANGAM_TOKENS.champagneGold
                : SANGAM_TOKENS.sandBorder,
              backgroundColor: isShortlisted
                ? SANGAM_TOKENS.champagneSoft
                : "transparent",
              color: SANGAM_TOKENS.inkPrimary,
              fontWeight: 600,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {isShortlisted ? "Remove from Shortlist" : "Shortlist"}
          </Button>

          <Button
            variant="contained"
            fullWidth
            startIcon={<FavoriteRounded />}
            onClick={handleSendInterest}
            disabled={
              isLoading ||
              isStatusLoading ||
              isLikePending ||
              localInterestStatus === "accepted" ||
              (localInterestStatus === "pending" && !isIncomingPending)
            }
            sx={{
              minHeight: 46,
              borderRadius: "12px",
              backgroundColor:
                localInterestStatus === "accepted"
                  ? SANGAM_TOKENS.tulsiJade
                  : SANGAM_TOKENS.sindoorRose,
              color: "#FFFFFF",
              fontWeight: 700,
              "&:hover": {
                backgroundColor:
                  localInterestStatus === "accepted"
                    ? "#116647"
                    : SANGAM_TOKENS.sindoorHover,
              },
            }}
          >
            {localInterestStatus === "accepted"
              ? "Connected"
              : isIncomingPending
              ? "Accept Match"
              : localInterestStatus === "pending"
              ? "Interest Sent"
              : membership.isFree
              ? "Upgrade to Express Interest"
              : "Express Interest"}
          </Button>
        </Box>
      )}
    </Box>
  );

  return (
    <>
      {isMobile ? (
        <Drawer
          anchor="bottom"
          open={Boolean(openDialog)}
          onClose={() => setOpenDialog(false)}
          ModalProps={{ disableScrollLock: true }}
          sx={{ zIndex: (theme) => theme.zIndex.modal }}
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
          {sheetBody}
        </Drawer>
      ) : (
        <Dialog
          open={Boolean(openDialog)}
          onClose={() => setOpenDialog(false)}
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
            {sheetBody}
          </DialogContent>
        </Dialog>
      )}

      <ExplorePremiumSheet
        open={internalPremiumOpen}
        onClose={() => setInternalPremiumOpen(false)}
        userProfile={viewerProfile}
        receivedCount={interactionSets?.receivedTotalRecords || 0}
        receivedProfiles={interactionSets?.receivedProfiles || []}
      />
    </>
  );
};

export default ProfileDialog;
