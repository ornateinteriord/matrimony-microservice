import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Pagination,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { toast } from "../../../../utils/toast";
import TokenService from "../../../token/tokenService";
import {
  useCancelSentInterest,
  useGetMemberDetails,
  useGetSentInterests,
} from "../../../api/User";
import ProfileDialog from "../../ProfileDialog/ProfileDialog";
import { LoadingTextSpinner } from "../../../../utils/common";
import UserCard from "../../../common/UserCard";
import { SANGAM_TOKENS } from "../../../../theme/theme";

const Sent = ({ refetchCounts }: { refetchCounts?: () => void }) => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));

  const [currentPage, setCurrentPage] = useState(1);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedCancelId, setSelectedCancelId] = useState<any>(null);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  const itemsPerPage = 6;
  const currentUserRegistrationNo = TokenService.getRegistrationNo();

  const { data: viewerProfile } = useGetMemberDetails(currentUserRegistrationNo);
  const { mutate: cancelInterest, isPending: isCancelling } = useCancelSentInterest();
  const {
    data: sentInterests,
    isPending: isLoading,
    mutate: fetchSentInterests,
  } = useGetSentInterests(currentUserRegistrationNo);

  useEffect(() => {
    fetchSentInterests({ page: currentPage - 1, pageSize: itemsPerPage });
  }, [currentPage, fetchSentInterests]);

  const totalPages = useMemo(() => {
    return sentInterests?.totalRecords
      ? Math.max(1, Math.ceil(sentInterests.totalRecords / itemsPerPage))
      : 1;
  }, [sentInterests]);

  const handleOpenDialog = useCallback((user: any) => {
    setSelectedUser(user);
    setOpenDialog(true);
  }, []);

  const handleRequestCancelClick = useCallback((interestId: any) => {
    setSelectedCancelId(interestId);
    setCancelConfirmOpen(true);
  }, []);

  const handleConfirmCancel = useCallback(() => {
    const interestToCancel = sentInterests?.content?.find(
      (item: any) => item._id === selectedCancelId
    );
    const targetReg =
      interestToCancel?.recipientdata?.registration_no ||
      interestToCancel?.recipient;
    if (!interestToCancel || !targetReg) return;

    cancelInterest(
      {
        sender: currentUserRegistrationNo,
        recipient: targetReg,
      },
      {
        onSuccess: () => {
          setSelectedCancelId(null);
          setCancelConfirmOpen(false);
          fetchSentInterests({ page: currentPage - 1, pageSize: itemsPerPage });
          refetchCounts?.();
        },
        onError: () => {
          toast.error("Failed to withdraw interest request.");
          setCancelConfirmOpen(false);
        },
      }
    );
  }, [
    selectedCancelId,
    sentInterests,
    cancelInterest,
    currentUserRegistrationNo,
    fetchSentInterests,
    currentPage,
    refetchCounts,
  ]);

  const handleCancelDialogClose = useCallback(() => {
    setSelectedCancelId(null);
    setCancelConfirmOpen(false);
  }, []);

  const list = sentInterests?.content || [];

  return (
    <Box sx={{ py: 1, width: "100%" }}>
      {isLoading ? (
        <LoadingTextSpinner />
      ) : list.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 5 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: SANGAM_TOKENS.inkPrimary }}>
            No sent interests yet
          </Typography>
          <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.9rem", mt: 0.5 }}>
            Swipe right or click Express Interest on profiles you like to see them here.
          </Typography>
        </Box>
      ) : (
        <>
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
            {list.map((interest: any) => (
              <UserCard
                key={interest._id}
                interestId={interest._id}
                profile={interest.recipientdata}
                viewerProfile={viewerProfile}
                onViewMore={handleOpenDialog}
                onCancelRequest={handleRequestCancelClick}
                showCancelButton={true}
              />
            ))}
          </Box>

          {totalPages > 1 && (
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
        </>
      )}

      {selectedUser && (
        <ProfileDialog
          openDialog={openDialog}
          setOpenDialog={setOpenDialog}
          selectedUser={selectedUser}
        />
      )}

      <Dialog open={cancelConfirmOpen} onClose={handleCancelDialogClose}>
        <DialogTitle sx={{ fontWeight: 700 }}>Withdraw Request</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: SANGAM_TOKENS.inkMuted }}>
            Are you sure you want to withdraw this interest request?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCancelDialogClose} variant="outlined">
            Keep Request
          </Button>
          <Button
            onClick={handleConfirmCancel}
            variant="contained"
            disabled={isCancelling}
            sx={{
              backgroundColor: SANGAM_TOKENS.sindoorRose,
              "&:hover": { backgroundColor: SANGAM_TOKENS.sindoorHover },
            }}
          >
            {isCancelling ? "Withdrawing..." : "Withdraw"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Sent;
