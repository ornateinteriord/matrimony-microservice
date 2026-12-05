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
import TokenService from "../../../../token/tokenService";
import {
  useGetAcceptedInterests,
  useGetMemberDetails,
  useRemoveAcceptedConnection,
} from "../../../../api/User";
import ProfileDialog from "../../../ProfileDialog/ProfileDialog";
import { LoadingTextSpinner } from "../../../../../utils/common";
import UserCard from "../../../../common/UserCard";
import { toast } from "../../../../../utils/toast";
import { SANGAM_TOKENS } from "../../../../../theme/theme";

const Accepted = ({ refetchCounts }: { refetchCounts?: () => void }) => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const registrationNo = TokenService.getRegistrationNo();

  const { data: viewerProfile } = useGetMemberDetails(registrationNo);
  const {
    data: responseData,
    isPending: isLoading,
    mutate: fetchAcceptedProfiles,
  } = useGetAcceptedInterests(registrationNo);
  const { mutate: removeConnection, isPending: isRemoving } =
    useRemoveAcceptedConnection();

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedRemoveId, setSelectedRemoveId] = useState<any>(null);
  const [removeConnectionConfirmOpen, setRemoveConnectionConfirmOpen] = useState(false);

  useEffect(() => {
    fetchAcceptedProfiles({ page: currentPage - 1, pageSize: itemsPerPage });
  }, [currentPage, fetchAcceptedProfiles]);

  const totalPages = useMemo(() => {
    return responseData?.totalRecords
      ? Math.max(1, Math.ceil(responseData.totalRecords / itemsPerPage))
      : 1;
  }, [responseData]);

  const handleOpenDialog = useCallback((user: any) => {
    setSelectedUser(user);
    setOpenDialog(true);
  }, []);

  const interests = responseData?.content || [];

  const handleRemoveConnectionClick = useCallback((interestId: any) => {
    setSelectedRemoveId(interestId);
    setRemoveConnectionConfirmOpen(true);
  }, []);

  const handleRemoveConnectionDialogClose = useCallback(() => {
    setSelectedRemoveId(null);
    setRemoveConnectionConfirmOpen(false);
  }, []);

  const handleConfirmRemove = useCallback(() => {
    const connectionToRemove = responseData?.content?.find(
      (item: any) => item._id === selectedRemoveId
    );
    if (!connectionToRemove) return;

    removeConnection(
      {
        sender: connectionToRemove.sender?.registration_no,
        recipient: registrationNo,
      },
      {
        onSuccess: () => {
          setSelectedRemoveId(null);
          setRemoveConnectionConfirmOpen(false);
          fetchAcceptedProfiles({ page: currentPage - 1, pageSize: itemsPerPage });
          refetchCounts?.();
        },
        onError: () => {
          toast.error("Failed to remove connection.");
          setRemoveConnectionConfirmOpen(false);
        },
      }
    );
  }, [
    selectedRemoveId,
    responseData,
    removeConnection,
    registrationNo,
    fetchAcceptedProfiles,
    currentPage,
    refetchCounts,
  ]);

  return (
    <Box sx={{ py: 1, width: "100%" }}>
      {isLoading ? (
        <LoadingTextSpinner />
      ) : interests.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 5 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: SANGAM_TOKENS.inkPrimary }}>
            No accepted connections yet
          </Typography>
          <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.9rem", mt: 0.5 }}>
            Accept incoming requests or express interest to build mutual connections.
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
            {interests.map((item: any, index: number) => {
              const profile = item.sender || {};
              return (
                <UserCard
                  key={item._id || index}
                  profile={profile}
                  viewerProfile={viewerProfile}
                  interestId={item._id}
                  onViewMore={handleOpenDialog}
                  showRemoveButton={true}
                  onRemoveConnection={handleRemoveConnectionClick}
                />
              );
            })}
          </Box>

          {totalPages > 1 && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={(_, value) => {
                  setCurrentPage(value);
                  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
                }}
                shape="rounded"
                color="primary"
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

      <Dialog open={removeConnectionConfirmOpen} onClose={handleRemoveConnectionDialogClose}>
        <DialogTitle sx={{ fontWeight: 700 }}>Remove Connection</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: SANGAM_TOKENS.inkMuted }}>
            Are you sure you want to remove this connection?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleRemoveConnectionDialogClose} variant="outlined">
            Cancel
          </Button>
          <Button
            onClick={handleConfirmRemove}
            variant="contained"
            disabled={isRemoving}
            sx={{
              backgroundColor: SANGAM_TOKENS.sindoorRose,
              "&:hover": { backgroundColor: SANGAM_TOKENS.sindoorHover },
            }}
          >
            {isRemoving ? "Removing..." : "Remove"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Accepted;
