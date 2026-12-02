import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";
import {
  useGetReceivedInterests,
  useUpdateInterestStatus,
} from "../../../../api/User";
import TokenService from "../../../../token/tokenService";
import toast from "react-hot-toast";
import { LoadingTextSpinner } from "../../../../../utils/common";
import UserCard from "../../../../common/UserCard";
import ProfileDialog from "../../../ProfileDialog/ProfileDialog";

const Requests = ({ refetchCounts }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedSender, setSelectedSender] = useState(null);
  const [isRejecting, setIsRejecting] = useState(false);

  // Add new state for profile dialog
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentTab, setCurrentTab] = useState(0);

  const itemsPerPage = 4;
  const recipient = TokenService.getRegistrationNo();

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
  }, [currentPage]);

  useEffect(() => {
    if (isError) {
      toast.error(
        error?.message || "Something went wrong while fetching requests"
      );
    }
  }, [isError, error]);

  const totalPages = useMemo(() => {
    return receivedInterests
      ? Math.ceil(receivedInterests.totalRecords / itemsPerPage)
      : 1;
  }, [receivedInterests]);

  const handleRejectClick = (senderRefNo) => {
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
          toast.success("Request rejected successfully");
          setIsRejecting(false);
          setRejectDialogOpen(false);
          fetchReceivedInterests({
            page: currentPage - 1,
            pageSize: itemsPerPage,
          });
          refetchCounts();
        },
        onError: (error) => {
          toast.error(
            error?.response?.data?.message || "Failed to reject request"
          );
          setIsRejecting(false);
        },
      }
    );
  };

  const handleRejectDialogClose = () => {
    setRejectDialogOpen(false);
    setSelectedSender(null);
  };

  // Add handleOpenDialog function
  const handleOpenDialog = (user) => {
    setSelectedUser(user);
    setOpenDialog(true);
  };

  const interests = receivedInterests?.content || [];

  return (
    <Box sx={{ padding: { xs: 1.25, sm: 3 } }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            sm: "repeat(2, minmax(0, 1fr))",
            md: "repeat(3, minmax(0, 1fr))",
            lg: "repeat(4, minmax(0, 1fr))",
          },
          gap: { xs: 1.25, sm: 2.5, md: 3 },
          mr: { xs: 0, sm: 2 },
          marginTop: 1,
          width: "100%",
          alignItems: "stretch",
        }}
      >
        {isFetching ? (
          <Box
            sx={{
              gridColumn: "1 / -1",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
            }}
          >
            <LoadingTextSpinner />
          </Box>
        ) : interests.length === 0 ? (
          <Typography variant="h6" sx={{ gridColumn: "1 / -1" }}>No pending requests found</Typography>
        ) : (
          interests.map((interest) => (
            <UserCard
              key={interest._id}
              profile={interest.sender}
              onViewMore={handleOpenDialog} // Add this prop
              onResponse={(senderRefNo, isAccepted) =>
                isAccepted
                  ? updateInterest(
                      {
                        sender: senderRefNo,
                        recipient,
                        status: "accepted",
                      },
                      {
                        onSuccess: () => {
                          toast.success("Request accepted successfully");
                          fetchReceivedInterests({
                            page: currentPage - 1,
                            pageSize: itemsPerPage,
                          });
                          refetchCounts();
                        },
                        onError: (error) => {
                          toast.error(
                            error?.response?.data?.message ||
                              "Failed to update request"
                          );
                        },
                      }
                    )
                  : handleRejectClick(senderRefNo)
              }
              showResponseButtons={true}
            />
          ))
        )}
      </Box>

      {/* Add ProfileDialog component */}
      {selectedUser && (
        <ProfileDialog
          openDialog={openDialog}
          setOpenDialog={setOpenDialog}
          selectedUser={selectedUser}
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          isLoading={false}
          isRequestTab={true}
        />
      )}

      {totalPages > 1 && interests.length > 0 && (
        <Box sx={{ display: "flex", justifyContent: { xs: "center", sm: "end" }, marginTop: 4 }}>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={(_, page) => setCurrentPage(page)}
            shape="rounded"
            color="primary"
            size={window.innerWidth < 600 ? "small" : "medium"}
            siblingCount={window.innerWidth < 600 ? 0 : 1}
            boundaryCount={1}
            sx={{
              maxWidth: "100%",
              "& .MuiPagination-ul": { flexWrap: "nowrap", justifyContent: "center" },
              "& .MuiPaginationItem-root": {
                minWidth: { xs: 28, sm: 32 },
                height: { xs: 28, sm: 32 },
                margin: { xs: "0 1.5px", sm: "0 3px" },
              },
            }}
          />
        </Box>
      )}

      {/* Reject Confirmation Dialog */}
      <Dialog open={rejectDialogOpen} onClose={handleRejectDialogClose}>
        <DialogTitle sx={{ fontWeight: 600, color: "black" }}>
          Reject Profile
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: "black" }}>
            Are you sure you want to reject this interest request?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleRejectDialogClose}
            variant="outlined"
            sx={{
              textTransform: "capitalize",
              color: "black",
              borderColor: "black",
              "&:hover": {
                backgroundColor: "#f0f0f0",
                borderColor: "black",
              },
            }}
          >
            No
          </Button>
          <Button
            onClick={handleConfirmReject}
            color="error"
            variant="contained"
            disabled={isRejecting}
            sx={{
              textTransform: "capitalize",
              "&:hover": {
                backgroundColor: "#d32f2f",
              },
            }}
          >
            {isRejecting ? "Rejecting..." : "Reject"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Requests;
