import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Pagination,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { FavoriteRounded } from "@mui/icons-material";
import {
  useGetMemberDetails,
  useGetReceivedInterests,
  useUpdateInterestStatus,
} from "../../../../api/User";
import TokenService from "../../../../token/tokenService";
import { toast } from "../../../../../utils/toast";
import { LoadingTextSpinner } from "../../../../../utils/common";
import UserCard from "../../../../common/UserCard";
import ProfileDialog from "../../../ProfileDialog/ProfileDialog";
import { triggerHaptic } from "../../../../../utils/haptics";
import { SANGAM_TOKENS } from "../../../../../theme/theme";

const Requests = ({ refetchCounts }: { refetchCounts?: () => void }) => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));

  const [currentPage, setCurrentPage] = useState(1);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedSender, setSelectedSender] = useState<string | null>(null);
  const [isRejecting, setIsRejecting] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [matchedProfile, setMatchedProfile] = useState<any>(null);

  const itemsPerPage = 6;
  const recipient = TokenService.getRegistrationNo();

  const { data: viewerProfile } = useGetMemberDetails(recipient);
  const {
    data: receivedInterests,
    isPending: isFetching,
    mutate: fetchReceivedInterests,
    isError,
    error,
  } = useGetReceivedInterests(recipient);

  const { mutate: updateInterest } = useUpdateInterestStatus();

  useEffect(() => {
    fetchReceivedInterests({ page: currentPage - 1, pageSize: itemsPerPage });
  }, [currentPage, fetchReceivedInterests]);

  useEffect(() => {
    if (isError && error) {
      toast.error(
        (error as any)?.message || "Something went wrong while fetching requests"
      );
    }
  }, [isError, error]);

  const totalPages = useMemo(() => {
    return receivedInterests?.totalRecords
      ? Math.max(1, Math.ceil(receivedInterests.totalRecords / itemsPerPage))
      : 1;
  }, [receivedInterests]);

  const handleRejectClick = (senderRefNo: string) => {
    setSelectedSender(senderRefNo);
    setRejectDialogOpen(true);
  };

  const handleConfirmReject = () => {
    if (!selectedSender) return;
    setIsRejecting(true);
    updateInterest(
      {
        sender: selectedSender,
        recipient,
        status: "rejected",
      },
      {
        onSuccess: () => {
          triggerHaptic("pass");
          setIsRejecting(false);
          setRejectDialogOpen(false);
          fetchReceivedInterests({
            page: currentPage - 1,
            pageSize: itemsPerPage,
          });
          refetchCounts?.();
        },
        onError: (err: any) => {
          toast.error(
            err?.response?.data?.message || "Failed to decline request"
          );
          setIsRejecting(false);
        },
      }
    );
  };

  const handleAccept = (senderProfile: any, senderRefNo: string) => {
    updateInterest(
      {
        sender: senderRefNo,
        recipient,
        status: "accepted",
      },
      {
        onSuccess: () => {
          triggerHaptic("success");
          setMatchedProfile(senderProfile);
          fetchReceivedInterests({
            page: currentPage - 1,
            pageSize: itemsPerPage,
          });
          refetchCounts?.();
        },
        onError: (err: any) => {
          toast.error(
            err?.response?.data?.message || "Failed to accept request"
          );
        },
      }
    );
  };

  const handleRejectDialogClose = () => {
    setRejectDialogOpen(false);
    setSelectedSender(null);
  };

  const handleOpenDialog = (user: any) => {
    setSelectedUser(user);
    setOpenDialog(true);
  };

  const interests = receivedInterests?.content || [];

  return (
    <Box sx={{ py: 1, width: "100%" }}>
      {isFetching ? (
        <LoadingTextSpinner />
      ) : interests.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 5 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: SANGAM_TOKENS.inkPrimary }}>
            No pending interest requests
          </Typography>
          <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.9rem", mt: 0.5 }}>
            New interest requests from other members will appear here.
          </Typography>
        </Box>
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
          {interests.map((interest: any) => (
            <UserCard
              key={interest._id}
              profile={interest.sender}
              viewerProfile={viewerProfile}
              onViewMore={handleOpenDialog}
              onResponse={(senderRefNo, isAccepted) =>
                isAccepted
                  ? handleAccept(interest.sender, senderRefNo)
                  : handleRejectClick(senderRefNo)
              }
              showResponseButtons={true}
            />
          ))}
        </Box>
      )}

      {selectedUser && (
        <ProfileDialog
          openDialog={openDialog}
          setOpenDialog={setOpenDialog}
          selectedUser={selectedUser}
          isRequestTab={true}
        />
      )}

      {totalPages > 1 && interests.length > 0 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={(_, page) => {
              setCurrentPage(page);
              window.scrollTo({ top: 0, left: 0, behavior: "auto" });
            }}
            shape="rounded"
            color="primary"
            size={isSmallScreen ? "small" : "medium"}
          />
        </Box>
      )}

      {/* Reject Confirmation Dialog */}
      <Dialog open={rejectDialogOpen} onClose={handleRejectDialogClose}>
        <DialogTitle sx={{ fontWeight: 700 }}>Decline Request</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: SANGAM_TOKENS.inkMuted }}>
            Are you sure you want to decline this interest request?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleRejectDialogClose} variant="outlined">
            No
          </Button>
          <Button
            onClick={handleConfirmReject}
            variant="contained"
            disabled={isRejecting}
            sx={{
              backgroundColor: SANGAM_TOKENS.sindoorRose,
              "&:hover": { backgroundColor: SANGAM_TOKENS.sindoorHover },
            }}
          >
            {isRejecting ? "Declining..." : "Decline"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Mutual Match Celebration Dialog */}
      <Dialog
        open={Boolean(matchedProfile)}
        onClose={() => setMatchedProfile(null)}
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
            label="CONNECTION ACCEPTED"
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
            You and{" "}
            {matchedProfile?.full_name ||
              matchedProfile?.first_name ||
              "this member"}{" "}
            are now connected.
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 2, mb: 3 }}>
            <Avatar
              src={viewerProfile?.image}
              sx={{ width: 64, height: 64, border: `2px solid ${SANGAM_TOKENS.champagneGold}` }}
            />
            <FavoriteRounded sx={{ color: SANGAM_TOKENS.sindoorRose, fontSize: 32 }} />
            <Avatar
              src={matchedProfile?.image}
              sx={{ width: 64, height: 64, border: `2px solid ${SANGAM_TOKENS.champagneGold}` }}
            />
          </Box>
          <Button
            variant="contained"
            fullWidth
            onClick={() => setMatchedProfile(null)}
            sx={{
              backgroundColor: SANGAM_TOKENS.champagneGold,
              color: SANGAM_TOKENS.inkPrimary,
              fontWeight: 700,
            }}
          >
            Continue
          </Button>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default Requests;
