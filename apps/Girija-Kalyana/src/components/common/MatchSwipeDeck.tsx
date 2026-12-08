import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AutoAwesome,
  Bookmark,
  BookmarkBorder,
  Close as CloseIcon,
  FavoriteRounded,
  HomeOutlined,
  InfoOutlined,
  Refresh,
  Replay,
  Tune,
  Verified as VerifiedIcon,
  WorkOutline,
} from "@mui/icons-material";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { toast } from "../../utils/toast";
import { computeCompatibility } from "../../utils/compatibility";
import { canonicalizeEntityDisplay } from "../../utils/entityNormalizer";
import { getImageDisplayState } from "../../utils/imageUrl";
import { resolveMembershipStatus } from "../../utils/membership";
import { triggerHaptic } from "../../utils/haptics";
import { useBackDismiss } from "../../hooks/usePlatformShell";
import { useCancelSentInterest, useSwipeLikeAction } from "../api/User";
import useStore from "../../store";
import TokenService from "../token/tokenService";
import { SANGAM_TOKENS } from "../../theme/theme";

interface MatchSwipeDeckProps {
  profiles: any[];
  viewerProfile?: any;
  selfRegNo: string | null;
  receivedSenderIds?: string[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  onOpenBioData: (profile: any) => void;
  onOpenFilters: () => void;
  onExplorePremium: (contextMessage?: string) => void;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
  onSwitchToGrid?: () => void;
  passedCount?: number;
  onClearPassed?: () => void;
  onNavigateAccepted?: () => void;
  hasMorePages?: boolean;
  onLoadNextPage?: () => void;
  onOpenSaved?: () => void;
}

const SWIPE_THRESHOLD_PX = 105;
const EMPTY_IDS: string[] = [];

const getRegNo = (profile: any): string =>
  String(profile?.registration_no || profile?.ref_no || "").trim();

const getPhotos = (profile: any): string[] => {
  const arr = Array.isArray(profile?.images) ? profile.images.filter(Boolean) : [];
  if (profile?.image && !arr.includes(profile.image)) {
    return [profile.image, ...arr];
  }
  return arr;
};

const getFullName = (profile: any): string =>
  profile?.full_name ||
  profile?.fullname ||
  `${profile?.first_name || ""} ${profile?.last_name || ""}`.trim() ||
  "Matrimony Member";

const MatchSwipeDeck: React.FC<MatchSwipeDeckProps> = ({
  profiles,
  viewerProfile,
  selfRegNo,
  receivedSenderIds = [],
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  onOpenBioData,
  onOpenFilters,
  onExplorePremium,
  hasActiveFilters = false,
  onResetFilters,
  onSwitchToGrid,
  passedCount = 0,
  onClearPassed,
  onNavigateAccepted,
  hasMorePages = false,
  onLoadNextPage,
  onOpenSaved,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const regKey = String(selfRegNo || "").trim();

  const shortlistedIds = useStore((s) =>
    regKey ? s.shortlistedIdsByUser[regKey] ?? EMPTY_IDS : EMPTY_IDS
  );
  const undoStack = useStore((s) => s.undoStack);
  const markPassed = useStore((s) => s.markPassed);
  const unmarkPassed = useStore((s) => s.unmarkPassed);
  const toggleShortlist = useStore((s) => s.toggleShortlist);
  const pushUndo = useStore((s) => s.pushUndo);
  const popUndo = useStore((s) => s.popUndo);

  const { mutateAsync: swipeLikeAsync } = useSwipeLikeAction();
  const { mutateAsync: cancelInterestAsync } = useCancelSentInterest();

  const [photoIndex, setPhotoIndex] = useState(0);
  const [restoredProfiles, setRestoredProfiles] = useState<any[]>([]);
  const [locallyHiddenIds, setLocallyHiddenIds] = useState<string[]>([]);
  const [mutualMatchProfile, setMutualMatchProfile] = useState<any | null>(null);
  const [isActionBusy, setIsActionBusy] = useState(false);
  const actionBusyRef = useRef(false);
  const didDragRef = useRef(false);
  const dragResetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (dragResetTimerRef.current !== null) {
        window.clearTimeout(dragResetTimerRef.current);
      }
    };
  }, []);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], prefersReducedMotion ? [0, 0, 0] : [-12, 0, 12]);
  const likeOpacity = useTransform(x, [25, 110], [0, 1]);
  const passOpacity = useTransform(x, [-110, -25], [1, 0]);

  useBackDismiss(Boolean(mutualMatchProfile), () => setMutualMatchProfile(null));

  const orderedDeck = useMemo(() => {
    const hiddenSet = new Set(locallyHiddenIds);
    const seen = new Set<string>();
    const combined: any[] = [];

    for (const item of [...restoredProfiles, ...profiles]) {
      const id = getRegNo(item);
      if (!id || seen.has(id) || hiddenSet.has(id)) continue;
      seen.add(id);
      combined.push(item);
    }
    return combined;
  }, [profiles, restoredProfiles, locallyHiddenIds]);

  const currentCard = orderedDeck[0] || null;
  const nextCard = orderedDeck[1] || null;

  const currentRegNo = currentCard ? getRegNo(currentCard) : "";
  const currentPhotos = useMemo(() => getPhotos(currentCard), [currentCard]);
  const currentPhoto = currentPhotos[photoIndex] || currentPhotos[0] || "";
  const [imgLoadError, setImgLoadError] = useState(false);

  useEffect(() => {
    setImgLoadError(false);
  }, [currentPhoto]);

  const currentPhotoState = getImageDisplayState(currentPhoto, imgLoadError);
  const currentCompat = useMemo(
    () => (currentCard ? computeCompatibility(viewerProfile, currentCard) : null),
    [viewerProfile, currentCard]
  );

  const canUndo = useMemo(
    () => undoStack.some((entry) => !regKey || entry.userRegNo === regKey),
    [undoStack, regKey]
  );

  const membership = useMemo(
    () => resolveMembershipStatus(viewerProfile, TokenService.getRole()),
    [viewerProfile]
  );

  useEffect(() => {
    setPhotoIndex(0);
    x.set(0);
  }, [currentRegNo, x]);

  const handlePass = useCallback(async () => {
    if (!currentCard || !currentRegNo || actionBusyRef.current) return;
    actionBusyRef.current = true;
    setIsActionBusy(true);
    try {
      triggerHaptic("pass");
      if (regKey) {
        markPassed(regKey, currentRegNo);
        pushUndo({
          userRegNo: regKey,
          targetRegNo: currentRegNo,
          action: "pass",
          profile: currentCard,
        });
      }
      setLocallyHiddenIds((prev) => (prev.includes(currentRegNo) ? prev : [...prev, currentRegNo]));
      setRestoredProfiles((prev) => prev.filter((p) => getRegNo(p) !== currentRegNo));
    } finally {
      x.set(0);
      actionBusyRef.current = false;
      setIsActionBusy(false);
    }
  }, [currentCard, currentRegNo, regKey, markPassed, pushUndo, x]);

  const handleLike = useCallback(async () => {
    if (!currentCard || !currentRegNo || actionBusyRef.current) return;

    if (membership.isFree) {
      x.set(0);
      triggerHaptic("light");
      onExplorePremium(
        `Upgrade to Silver or Premium to express interest in ${getFullName(currentCard)} and unlock direct contact.`
      );
      return;
    }

    actionBusyRef.current = true;
    setIsActionBusy(true);
    try {
      const isIncomingPending = receivedSenderIds.includes(currentRegNo);
      const res = await swipeLikeAsync({
        selfRegNo: regKey,
        targetRegNo: currentRegNo,
        isIncomingPending,
      });

      triggerHaptic("success");
      if (regKey) {
        pushUndo({
          userRegNo: regKey,
          targetRegNo: currentRegNo,
          action: res.matched ? "mutual_accept" : "like",
          profile: currentCard,
        });
      }

      setLocallyHiddenIds((prev) => (prev.includes(currentRegNo) ? prev : [...prev, currentRegNo]));
      setRestoredProfiles((prev) => prev.filter((p) => getRegNo(p) !== currentRegNo));

      if (res.matched) {
        setMutualMatchProfile(currentCard);
      } else {
        toast.success(`Interest expressed to ${getFullName(currentCard)}`);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "";
      if (msg.toLowerCase().includes("already")) {
        toast.info("Interest already sent to this profile.");
        setLocallyHiddenIds((prev) => (prev.includes(currentRegNo) ? prev : [...prev, currentRegNo]));
      } else {
        toast.error("Could not send interest right now. Please try again.");
      }
    } finally {
      x.set(0);
      actionBusyRef.current = false;
      setIsActionBusy(false);
    }
  }, [
    currentCard,
    currentRegNo,
    membership.isFree,
    onExplorePremium,
    receivedSenderIds,
    swipeLikeAsync,
    regKey,
    pushUndo,
    x,
  ]);

  const handleUndo = useCallback(async () => {
    if (!canUndo || actionBusyRef.current) return;
    const last = popUndo(regKey || undefined);
    if (!last) return;

    actionBusyRef.current = true;
    setIsActionBusy(true);
    try {
      triggerHaptic("light");
      if (last.action === "pass") {
        unmarkPassed(last.userRegNo, last.targetRegNo);
      } else if (last.action === "like") {
        await cancelInterestAsync({
          sender: last.userRegNo,
          recipient: last.targetRegNo,
        });
      }

      setLocallyHiddenIds((prev) => prev.filter((id) => id !== last.targetRegNo));
      if (last.profile) {
        setRestoredProfiles((prev) => [
          last.profile,
          ...prev.filter((p) => getRegNo(p) !== last.targetRegNo),
        ]);
      }
      toast.info("Last profile restored to top of deck");
    } catch {
      toast.error("Could not undo previous interest.");
    } finally {
      actionBusyRef.current = false;
      setIsActionBusy(false);
    }
  }, [canUndo, popUndo, regKey, unmarkPassed, cancelInterestAsync]);

  const handleShortlist = useCallback(() => {
    if (!currentCard || !currentRegNo || !regKey) return;
    const active = toggleShortlist(regKey, currentRegNo);
    triggerHaptic("light");
    toast.success(
      active
        ? `Shortlisted ${getFullName(currentCard)}`
        : `Removed ${getFullName(currentCard)} from shortlist`
    );
  }, [currentCard, currentRegNo, regKey, toggleShortlist]);

  // Keyboard shortcuts for Desktop Discovery (ArrowLeft=Pass, ArrowRight=Like, ArrowUp=Bio-Data, Z=Undo)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentCard || mutualMatchProfile) return;
      const targetTag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (targetTag === "input" || targetTag === "textarea" || targetTag === "select") return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePass();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleLike();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        onOpenBioData(currentCard);
      } else if ((e.key === "z" || e.key === "Z") && canUndo) {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentCard, mutualMatchProfile, handlePass, handleLike, onOpenBioData, canUndo, handleUndo]);

  const handlePhotoTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (didDragRef.current) {
      e.stopPropagation();
      return;
    }
    if (currentPhotos.length <= 1) {
      onOpenBioData(currentCard);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX < 0.35) {
      e.stopPropagation();
      setPhotoIndex((prev) => (prev > 0 ? prev - 1 : currentPhotos.length - 1));
    } else if (relX > 0.65) {
      e.stopPropagation();
      setPhotoIndex((prev) => (prev < currentPhotos.length - 1 ? prev + 1 : 0));
    } else {
      onOpenBioData(currentCard);
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 420, gap: 2 }}>
        <CircularProgress sx={{ color: SANGAM_TOKENS.midnightInk }} />
        <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontWeight: 500 }}>
          Curating compatible profiles for you...
        </Typography>
      </Box>
    );
  }

  if (isError) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 4,
          textAlign: "center",
          borderRadius: "16px",
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          backgroundColor: SANGAM_TOKENS.card,
          maxWidth: 480,
          mx: "auto",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
          Unable to load your match deck
        </Typography>
        <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.9rem", mb: 2.5 }}>
          {errorMessage || "Please check your connection and try again."}
        </Typography>
        {onRetry && (
          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={onRetry}
            sx={{ backgroundColor: SANGAM_TOKENS.midnightInk }}
          >
            Retry
          </Button>
        )}
      </Paper>
    );
  }

  if (!currentCard) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4 },
          textAlign: "center",
          borderRadius: "18px",
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          backgroundColor: SANGAM_TOKENS.card,
          maxWidth: 540,
          mx: "auto",
          my: 2,
        }}
      >
        <Box
          sx={{
            width: 60,
            height: 60,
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
          <AutoAwesome fontSize="large" />
        </Box>
        <Typography
          variant="h5"
          sx={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, mb: 1 }}
        >
          You&apos;ve Seen Every Match Here
        </Typography>
        <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.92rem", mb: 3 }}>
          {hasActiveFilters
            ? "No more profiles match your active filters. Widen your age or city filter to see more matches."
            : "You have reviewed all current recommendations. Revisit passed profiles or browse the full directory."}
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25, justifyContent: "center" }}>
          {hasMorePages && onLoadNextPage && (
            <Button
              variant="contained"
              onClick={onLoadNextPage}
              sx={{ backgroundColor: SANGAM_TOKENS.sindoorRose, "&:hover": { backgroundColor: SANGAM_TOKENS.sindoorHover } }}
            >
              Load More Matches
            </Button>
          )}
          {onClearPassed && (
            <Button
              variant={hasMorePages ? "outlined" : "contained"}
              startIcon={<Replay />}
              onClick={() => {
                setLocallyHiddenIds([]);
                setRestoredProfiles([]);
                onClearPassed();
                toast.success("All passed profiles have been restored.");
              }}
              sx={
                hasMorePages
                  ? { borderColor: SANGAM_TOKENS.champagneGold, color: SANGAM_TOKENS.midnightInk }
                  : { backgroundColor: SANGAM_TOKENS.midnightInk }
              }
            >
              {passedCount > 0 ? `Rollback All Profiles (${passedCount})` : "Rollback All Profiles"}
            </Button>
          )}
          {hasActiveFilters && onResetFilters && (
            <Button
              variant="outlined"
              onClick={onResetFilters}
              sx={{ borderColor: SANGAM_TOKENS.sandBorder, color: SANGAM_TOKENS.inkPrimary }}
            >
              Reset Filters
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<Tune />}
            onClick={onOpenFilters}
            sx={{ borderColor: SANGAM_TOKENS.sandBorder, color: SANGAM_TOKENS.inkPrimary }}
          >
            Adjust Filters
          </Button>
          {onOpenSaved && shortlistedIds.length > 0 && (
            <Button
              variant="outlined"
              startIcon={<Bookmark />}
              onClick={onOpenSaved}
              sx={{ borderColor: SANGAM_TOKENS.champagneGold, color: SANGAM_TOKENS.midnightInk }}
            >
              Saved Profiles ({shortlistedIds.length})
            </Button>
          )}
          {onSwitchToGrid && (
            <Button variant="text" onClick={onSwitchToGrid} sx={{ color: SANGAM_TOKENS.sindoorRose }}>
              Switch to Grid View
            </Button>
          )}
        </Box>
      </Paper>
    );
  }

  const isShortlisted = Boolean(currentRegNo && shortlistedIds.includes(currentRegNo));
  const fullName = getFullName(currentCard);
  const nativeCountryShort = canonicalizeEntityDisplay(currentCard?.country, "country");
  const nativeAddressLabel =
    [currentCard?.city, currentCard?.state, nativeCountryShort].filter(Boolean).join(", ") ||
    "Native N/A";
  const workCountryShort = canonicalizeEntityDisplay(
    currentCard?.work_country || currentCard?.occupation_country,
    "country"
  );
  const workAddressLabel = [
    currentCard?.work_city,
    currentCard?.work_state,
    workCountryShort,
  ]
    .filter(Boolean)
    .join(", ");
  const jobWithWorkLabel = workAddressLabel
    ? `${currentCard?.occupation || "Not specified"} • ${workAddressLabel}`
    : currentCard?.occupation || "Not specified";

  return (
    <>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "minmax(340px, 430px) minmax(280px, 1fr)" },
          gap: { xs: 2, md: 3.5 },
          alignItems: "start",
          width: "100%",
        }}
      >
        {/* LEFT / MOBILE CENTER: Interactive Card Stack + Thumb Action Dock */}
        <Box
          className="ss-swipe-deck-surface"
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: "100%",
            maxWidth: 440,
            mx: "auto",
          }}
        >
          <Box
            sx={{
              position: "relative",
              width: "100%",
              height: {
                xs: "clamp(280px, calc(100dvh - 370px), 440px)",
                md: "clamp(360px, calc(100dvh - 310px), 490px)",
              },
            }}
          >
            {/* Next Card Preview Layer */}
            {nextCard && (
              <Box
                aria-hidden
                sx={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "20px",
                  overflow: "hidden",
                  backgroundColor: SANGAM_TOKENS.card,
                  border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                  transform: prefersReducedMotion ? "none" : "scale(0.95) translateY(12px)",
                  opacity: 0.72,
                  zIndex: 1,
                }}
              >
                {getPhotos(nextCard)[0] && (
                  <img
                    src={getPhotos(nextCard)[0]}
                    alt=""
                    style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }}
                  />
                )}
              </Box>
            )}

            {/* Active Draggable Card */}
            <AnimatePresence mode="popLayout">
              <motion.div
                key={currentRegNo}
                style={{
                  position: "absolute",
                  inset: 0,
                  zIndex: 2,
                  x,
                  rotate,
                  cursor: "grab",
                }}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { scale: 0.96, opacity: 0.85, y: 10 }
                }
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.15 }
                    : { type: "spring", stiffness: 260, damping: 24 }
                }
                drag={prefersReducedMotion || isActionBusy ? false : "x"}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.85}
                onPointerDown={() => {
                  if (dragResetTimerRef.current !== null) {
                    window.clearTimeout(dragResetTimerRef.current);
                    dragResetTimerRef.current = null;
                  }
                  didDragRef.current = false;
                }}
                onDragStart={() => {
                  if (dragResetTimerRef.current !== null) {
                    window.clearTimeout(dragResetTimerRef.current);
                    dragResetTimerRef.current = null;
                  }
                  didDragRef.current = false;
                }}
                onDrag={(_, info) => {
                  if (Math.abs(info.offset.x) > 6 || Math.abs(info.offset.y) > 6) {
                    didDragRef.current = true;
                  }
                }}
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 6 || Math.abs(info.offset.y) > 6) {
                    didDragRef.current = true;
                  }
                  if (didDragRef.current) {
                    if (dragResetTimerRef.current !== null) {
                      window.clearTimeout(dragResetTimerRef.current);
                    }
                    dragResetTimerRef.current = window.setTimeout(() => {
                      didDragRef.current = false;
                      dragResetTimerRef.current = null;
                    }, 100);
                  }
                  if (info.offset.x > SWIPE_THRESHOLD_PX || info.velocity.x > 480) {
                    handleLike();
                  } else if (info.offset.x < -SWIPE_THRESHOLD_PX || info.velocity.x < -480) {
                    handlePass();
                  }
                }}
              >
                <Box
                  sx={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "20px",
                    overflow: "hidden",
                    position: "relative",
                    backgroundColor: SANGAM_TOKENS.midnightInk,
                    border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                    boxShadow: "0 14px 36px rgba(136, 19, 55, 0.16)",
                  }}
                >
                  {/* Photo Surface (tap left/right to cycle photos, middle/bottom for Bio-Data) */}
                  <Box
                    onClick={handlePhotoTap}
                    sx={{ position: "relative", width: "100%", height: "100%" }}
                  >
                    {currentPhotoState === "valid" ? (
                      <img
                        src={currentPhoto}
                        alt={fullName}
                        draggable={false}
                        onError={() => setImgLoadError(true)}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          objectPosition: "center top",
                          display: "block",
                        }}
                      />
                    ) : currentPhotoState === "unavailable" ? (
                      <img
                        src="/image-unavailable.png"
                        alt="Photo unavailable"
                        draggable={false}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          objectPosition: "center",
                          display: "block",
                        }}
                      />
                    ) : (
                      <Box
                        sx={{
                          width: "100%",
                          height: "100%",
                          background: "linear-gradient(155deg, #9F1239 0%, #881337 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: "'Playfair Display', Georgia, serif",
                          fontSize: "6rem",
                          fontWeight: 700,
                          color: "rgba(212, 175, 55, 0.45)",
                        }}
                      >
                        {fullName.charAt(0).toUpperCase()}
                      </Box>
                    )}

                    {/* Segmented Story Bars */}
                    {currentPhotos.length > 1 && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: 10,
                          left: 12,
                          right: 12,
                          display: "flex",
                          gap: 0.75,
                          zIndex: 4,
                        }}
                      >
                        {currentPhotos.map((_, idx) => (
                          <Box
                            key={`seg-${idx}`}
                            sx={{
                              flex: 1,
                              height: 3.5,
                              borderRadius: "4px",
                              backgroundColor:
                                idx === photoIndex ? "#FFFFFF" : "rgba(255, 255, 255, 0.38)",
                            }}
                          />
                        ))}
                      </Box>
                    )}

                    {/* Drag Stamp Overlays */}
                    <motion.div
                      style={{
                        opacity: likeOpacity,
                        position: "absolute",
                        top: 38,
                        left: 18,
                        zIndex: 5,
                        pointerEvents: "none",
                      }}
                    >
                      <Box
                        sx={{
                          px: 1.75,
                          py: 0.6,
                          borderRadius: "10px",
                          border: `2px solid ${SANGAM_TOKENS.sindoorRose}`,
                          backgroundColor: "rgba(251, 233, 237, 0.94)",
                          color: SANGAM_TOKENS.sindoorRose,
                          fontWeight: 800,
                          fontSize: "0.9rem",
                          letterSpacing: "0.08em",
                          transform: "rotate(-8deg)",
                        }}
                      >
                        INTEREST SENT
                      </Box>
                    </motion.div>

                    <motion.div
                      style={{
                        opacity: passOpacity,
                        position: "absolute",
                        top: 38,
                        right: 18,
                        zIndex: 5,
                        pointerEvents: "none",
                      }}
                    >
                      <Box
                        sx={{
                          px: 1.75,
                          py: 0.6,
                          borderRadius: "10px",
                          border: `2px solid ${SANGAM_TOKENS.passStone}`,
                          backgroundColor: "rgba(250, 247, 242, 0.94)",
                          color: SANGAM_TOKENS.inkPrimary,
                          fontWeight: 800,
                          fontSize: "0.9rem",
                          letterSpacing: "0.08em",
                          transform: "rotate(8deg)",
                        }}
                      >
                        PASSED
                      </Box>
                    </motion.div>

                    {/* Top Compatibility Seal & Verified Badges */}
                    <Box
                      sx={{
                        position: "absolute",
                        top: currentPhotos.length > 1 ? 22 : 12,
                        left: 12,
                        right: 12,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        zIndex: 4,
                      }}
                    >
                      <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
                        {currentCompat && (
                          <Chip
                            label={`${currentCompat.score}% Match`}
                            size="small"
                            className="ss-tabular"
                            sx={{
                              height: 26,
                              backgroundColor: "rgba(136, 19, 55, 0.88)",
                              color: SANGAM_TOKENS.champagneGold,
                              border: `1px solid ${SANGAM_TOKENS.champagneGold}`,
                              fontWeight: 800,
                              fontSize: "0.75rem",
                            }}
                          />
                        )}
                        {currentCompat?.isVerified && (
                          <Chip
                            icon={<VerifiedIcon sx={{ fontSize: "14px !important", color: "#fff !important" }} />}
                            label="Photo Verified"
                            size="small"
                            sx={{
                              height: 26,
                              backgroundColor: SANGAM_TOKENS.tulsiJade,
                              color: "#FFFFFF",
                              fontWeight: 700,
                              fontSize: "0.72rem",
                            }}
                          />
                        )}
                      </Box>

                      <IconButton
                        size="small"
                        aria-label="Open full bio-data"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenBioData(currentCard);
                        }}
                        sx={{
                          backgroundColor: "rgba(136, 19, 55, 0.78)",
                          color: "#FFFFFF",
                          width: 36,
                          height: 36,
                          "&:hover": { backgroundColor: SANGAM_TOKENS.midnightInk },
                        }}
                      >
                        <InfoOutlined fontSize="small" />
                      </IconButton>
                    </Box>

                    {/* Bottom Scrim & Patrika Identity */}
                    <Box
                      sx={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        pt: 8,
                        pb: 2,
                        px: 2.25,
                        background:
                          "linear-gradient(to top, rgba(136, 19, 55, 0.96) 0%, rgba(136, 19, 55, 0.72) 55%, rgba(136, 19, 55, 0) 100%)",
                        zIndex: 3,
                      }}
                    >
                      <Typography
                        sx={{
                          fontFamily: "'Playfair Display', Georgia, serif",
                          fontWeight: 700,
                          fontSize: { xs: "1.45rem", sm: "1.6rem" },
                          color: "#FFFFFF",
                          lineHeight: 1.15,
                        }}
                      >
                        {fullName}
                        {currentCompat?.age ? `, ${currentCompat.age}` : ""}
                      </Typography>

                      <Typography
                        sx={{
                          fontSize: "0.84rem",
                          color: SANGAM_TOKENS.champagneGold,
                          fontWeight: 600,
                          mt: 0.4,
                        }}
                      >
                        {currentCompat?.heightLabel !== "Height N/A"
                          ? `${currentCompat?.heightLabel} • `
                          : ""}
                        {currentCard?.mother_tounge || currentCard?.mother_tongue || "Matrimony"}
                        {currentCard?.caste ? ` • ${currentCard.caste}` : ""}
                      </Typography>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mt: 0.8, flexWrap: "wrap" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "#E2E8F0", fontSize: "0.8rem" }}>
                          <WorkOutline sx={{ fontSize: 15 }} />
                          <span>{jobWithWorkLabel}</span>
                        </Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "#CBD5E1", fontSize: "0.8rem" }}>
                          <HomeOutlined sx={{ fontSize: 15 }} />
                          <span>{nativeAddressLabel}</span>
                        </Box>
                      </Box>

                      {/* Compatibility Why-You-Match Pills */}
                      {currentCompat && currentCompat.matchReasons.length > 0 && (
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.6, mt: 1.1 }}>
                          {currentCompat.matchReasons.map((reason) => (
                            <Chip
                              key={reason}
                              label={reason}
                              size="small"
                              sx={{
                                height: 22,
                                backgroundColor: "rgba(255, 255, 255, 0.14)",
                                color: "#FFFFFF",
                                fontSize: "0.69rem",
                                fontWeight: 600,
                                border: "1px solid rgba(255, 255, 255, 0.22)",
                              }}
                            />
                          ))}
                        </Box>
                      )}
                    </Box>
                  </Box>
                </Box>
              </motion.div>
            </AnimatePresence>
          </Box>

          {/* Thumb-Zone Action Dock (min 48px targets on primary actions) */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: { xs: 1.5, sm: 2.25 },
              mt: { xs: 1, md: 2 },
              py: { xs: 0.75, sm: 1 },
              px: { xs: 2, sm: 2.5 },
              borderRadius: "20px",
              backgroundColor: SANGAM_TOKENS.card,
              border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
              boxShadow: "0 6px 24px rgba(136, 19, 55, 0.08)",
            }}
          >
            <Tooltip title="Undo last swipe (Z)">
              <span>
                <IconButton
                  aria-label="Undo last swipe"
                  onClick={handleUndo}
                  disabled={!canUndo || isActionBusy}
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: "14px",
                    backgroundColor: SANGAM_TOKENS.parchment,
                    border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                    color: canUndo ? SANGAM_TOKENS.midnightInk : "#B8B0A2",
                  }}
                >
                  <Replay fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>

            <Tooltip title="Pass (Left Arrow)">
              <span>
                <IconButton
                  aria-label="Pass profile"
                  onClick={handlePass}
                  disabled={isActionBusy}
                  sx={{
                    width: { xs: 52, sm: 56 },
                    height: { xs: 52, sm: 56 },
                    borderRadius: "16px",
                    backgroundColor: SANGAM_TOKENS.parchment,
                    border: `1.5px solid ${SANGAM_TOKENS.sandBorder}`,
                    color: SANGAM_TOKENS.passStone,
                    "&:hover": {
                      backgroundColor: SANGAM_TOKENS.sandSoft,
                      color: SANGAM_TOKENS.inkPrimary,
                    },
                  }}
                >
                  <CloseIcon fontSize="medium" />
                </IconButton>
              </span>
            </Tooltip>

            <Tooltip title={isShortlisted ? "Shortlisted" : "Shortlist"}>
              <span>
                <IconButton
                  aria-label={isShortlisted ? "Remove from shortlist" : "Shortlist profile"}
                  onClick={handleShortlist}
                  disabled={isActionBusy}
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: "14px",
                    backgroundColor: isShortlisted
                      ? SANGAM_TOKENS.champagneSoft
                      : SANGAM_TOKENS.parchment,
                    border: `1px solid ${
                      isShortlisted ? SANGAM_TOKENS.champagneGold : SANGAM_TOKENS.sandBorder
                    }`,
                    color: isShortlisted
                      ? SANGAM_TOKENS.champagneText
                      : SANGAM_TOKENS.midnightInk,
                  }}
                >
                  {isShortlisted ? <Bookmark /> : <BookmarkBorder />}
                </IconButton>
              </span>
            </Tooltip>

            <Tooltip title="Express Interest (Right Arrow)">
              <span>
                <IconButton
                  aria-label="Express interest"
                  onClick={handleLike}
                  disabled={isActionBusy}
                  sx={{
                    width: { xs: 56, sm: 60 },
                    height: { xs: 56, sm: 60 },
                    borderRadius: "16px",
                    backgroundColor: SANGAM_TOKENS.sindoorRose,
                    color: "#FFFFFF",
                    boxShadow: "0 6px 18px rgba(180, 35, 60, 0.3)",
                    "&:hover": {
                      backgroundColor: SANGAM_TOKENS.sindoorHover,
                    },
                  }}
                >
                  {isActionBusy ? (
                    <CircularProgress size={22} color="inherit" />
                  ) : (
                    <FavoriteRounded fontSize="medium" />
                  )}
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        </Box>

        {/* RIGHT (Desktop md+): Patrika Match Seal & Bio-Data Inspector */}
        <Paper
          elevation={0}
          sx={{
            display: { xs: "none", md: "flex" },
            flexDirection: "column",
            p: 3,
            borderRadius: "18px",
            border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            backgroundColor: SANGAM_TOKENS.card,
            gap: 2.25,
          }}
        >
          {/* Patrika Match Seal Header */}
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
            <Box>
              <Typography
                sx={{
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  color: SANGAM_TOKENS.champagneText,
                  textTransform: "uppercase",
                }}
              >
                Patrika Compatibility Seal
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontWeight: 700,
                  mt: 0.3,
                }}
              >
                {fullName}
              </Typography>
              <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.86rem" }}>
                ID: {currentRegNo} • {orderedDeck.length} remaining in queue
              </Typography>
            </Box>

            {currentCompat && (
              <Box
                sx={{
                  width: 74,
                  height: 74,
                  borderRadius: "16px",
                  border: `2px dashed ${SANGAM_TOKENS.champagneGold}`,
                  backgroundColor: SANGAM_TOKENS.champagneSoft,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Typography
                  className="ss-tabular"
                  sx={{ fontSize: "1.35rem", fontWeight: 800, color: SANGAM_TOKENS.midnightInk, lineHeight: 1 }}
                >
                  {currentCompat.score}%
                </Typography>
                <Typography sx={{ fontSize: "0.66rem", fontWeight: 700, color: SANGAM_TOKENS.champagneText }}>
                  MATCH
                </Typography>
              </Box>
            )}
          </Box>

          <Divider sx={{ borderColor: SANGAM_TOKENS.sandBorder }} />

          {/* Why You Match */}
          {currentCompat && currentCompat.matchReasons.length > 0 && (
            <Box>
              <Typography sx={{ fontSize: "0.78rem", fontWeight: 700, color: SANGAM_TOKENS.inkMuted, mb: 1 }}>
                WHY YOU MATCH
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.8 }}>
                {currentCompat.matchReasons.map((reason) => (
                  <Chip
                    key={reason}
                    label={reason}
                    sx={{
                      backgroundColor: SANGAM_TOKENS.tulsiTint,
                      color: SANGAM_TOKENS.tulsiJade,
                      fontWeight: 700,
                      fontSize: "0.78rem",
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}

          {/* Family, Horoscope & Career Peek */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 1.5,
              p: 2,
              borderRadius: "14px",
              backgroundColor: SANGAM_TOKENS.parchment,
              border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
            }}
          >
            <Box>
              <Typography sx={{ fontSize: "0.7rem", fontWeight: 700, color: SANGAM_TOKENS.inkMuted, textTransform: "uppercase" }}>
                Education
              </Typography>
              <Typography sx={{ fontSize: "0.88rem", fontWeight: 600 }}>
                {currentCard?.educational_qualification || "Not specified"}
              </Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: "0.7rem", fontWeight: 700, color: SANGAM_TOKENS.inkMuted, textTransform: "uppercase" }}>
                Occupation
              </Typography>
              <Typography sx={{ fontSize: "0.88rem", fontWeight: 600 }}>
                {currentCard?.occupation || "Not specified"}
              </Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: "0.7rem", fontWeight: 700, color: SANGAM_TOKENS.inkMuted, textTransform: "uppercase" }}>
                Gotra / Subcaste
              </Typography>
              <Typography sx={{ fontSize: "0.88rem", fontWeight: 600 }}>
                {[currentCard?.gotra, currentCard?.subcaste].filter(Boolean).join(" • ") || "Not specified"}
              </Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: "0.7rem", fontWeight: 700, color: SANGAM_TOKENS.inkMuted, textTransform: "uppercase" }}>
                Rashi / Nakshatra
              </Typography>
              <Typography sx={{ fontSize: "0.88rem", fontWeight: 600 }}>
                {[currentCard?.rashi, currentCard?.nakshatra].filter(Boolean).join(" • ") || "Not specified"}
              </Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: "0.7rem", fontWeight: 700, color: SANGAM_TOKENS.inkMuted, textTransform: "uppercase" }}>
                Marital Status
              </Typography>
              <Typography sx={{ fontSize: "0.88rem", fontWeight: 600 }}>
                {currentCard?.marital_status || "Unmarried"}
              </Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: "0.7rem", fontWeight: 700, color: SANGAM_TOKENS.inkMuted, textTransform: "uppercase" }}>
                Dietary Habit
              </Typography>
              <Typography sx={{ fontSize: "0.88rem", fontWeight: 600 }}>
                {currentCard?.diet || "Not specified"}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", gap: 1.5, mt: 0.5 }}>
            <Button
              variant="outlined"
              fullWidth
              onClick={() => onOpenBioData(currentCard)}
              sx={{
                minHeight: 46,
                borderColor: SANGAM_TOKENS.midnightInk,
                color: SANGAM_TOKENS.midnightInk,
                fontWeight: 700,
              }}
            >
              Open Full Bio-Data
            </Button>
            <Button
              variant="contained"
              fullWidth
              startIcon={<FavoriteRounded />}
              onClick={handleLike}
              disabled={isActionBusy}
              sx={{
                minHeight: 46,
                backgroundColor: SANGAM_TOKENS.sindoorRose,
                color: "#FFFFFF",
                fontWeight: 700,
                "&:hover": { backgroundColor: SANGAM_TOKENS.sindoorHover },
              }}
            >
              Express Interest
            </Button>
          </Box>

          <Typography sx={{ fontSize: "0.74rem", color: SANGAM_TOKENS.inkMuted, textAlign: "center" }}>
            Keyboard shortcuts: ← Pass · → Express Interest · ↑ Bio-Data · Z Undo
          </Typography>
        </Paper>
      </Box>

      {/* Mutual Match Celebration Dialog */}
      <Dialog
        open={Boolean(mutualMatchProfile)}
        onClose={() => setMutualMatchProfile(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "16px",
            backgroundColor: SANGAM_TOKENS.midnightInk,
            color: "#FFFFFF",
            border: `2px solid ${SANGAM_TOKENS.champagneGold}`,
          },
        }}
      >
        <DialogContent sx={{ textAlign: "center", p: 3.5 }}>
          <Chip
            label="MUTUAL INTEREST ACCEPTED"
            size="small"
            sx={{
              backgroundColor: SANGAM_TOKENS.champagneGold,
              color: SANGAM_TOKENS.inkPrimary,
              fontWeight: 800,
              fontSize: "0.7rem",
              mb: 1.5,
            }}
          />
          <Typography
            variant="h4"
            sx={{
              fontFamily: "'Playfair Display', Georgia, serif",
              color: "#FFFFFF",
              fontWeight: 700,
              mb: 1,
            }}
          >
            It&apos;s a Match!
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.8)", fontSize: "0.9rem", mb: 3 }}>
            You and {getFullName(mutualMatchProfile)} have expressed interest in connecting.
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 2, mb: 3 }}>
            <Avatar
              src={viewerProfile?.image}
              alt="You"
              sx={{ width: 72, height: 72, border: `3px solid ${SANGAM_TOKENS.champagneGold}` }}
            >
              {getFullName(viewerProfile).charAt(0)}
            </Avatar>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: "12px",
                backgroundColor: SANGAM_TOKENS.sindoorRose,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FavoriteRounded sx={{ color: "#FFFFFF" }} />
            </Box>
            <Avatar
              src={mutualMatchProfile?.image}
              alt={getFullName(mutualMatchProfile)}
              sx={{ width: 72, height: 72, border: `3px solid ${SANGAM_TOKENS.champagneGold}` }}
            >
              {getFullName(mutualMatchProfile).charAt(0)}
            </Avatar>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
            {onNavigateAccepted && (
              <Button
                variant="contained"
                fullWidth
                onClick={() => {
                  setMutualMatchProfile(null);
                  onNavigateAccepted();
                }}
                sx={{
                  backgroundColor: SANGAM_TOKENS.champagneGold,
                  color: SANGAM_TOKENS.inkPrimary,
                  fontWeight: 700,
                  "&:hover": { backgroundColor: "#C49B26" },
                }}
              >
                View Connected Matches
              </Button>
            )}
            <Button
              variant="outlined"
              fullWidth
              onClick={() => setMutualMatchProfile(null)}
              sx={{
                borderColor: "rgba(255,255,255,0.3)",
                color: "#FFFFFF",
                "&:hover": { borderColor: "#FFFFFF", backgroundColor: "rgba(255,255,255,0.08)" },
              }}
            >
              Keep Discovering
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MatchSwipeDeck;
