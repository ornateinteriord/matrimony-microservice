import {
  useState,
  useMemo,
  useCallback,
  useEffect,
} from "react";
import {
  Box,
  Typography,
  Pagination,
} from "@mui/material";

import { useGetAllUsersProfiles } from "../../api/User";
import TokenService from "../../token/tokenService";
import ProfileDialog from "../ProfileDialog/ProfileDialog";
import GenderFilter from "../../../utils/Filters/GenderFilter";
import PageBlurLoader from "../../common/PageBlurLoader";
import PageTitle from "../../UI/PageTitle";
import UserCard from "../../common/UserCard";

const itemsPerPage = 8;

const ViewAll = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentTab, setCurrentTab] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStatus, setSelectedStatus] = useState("all");

  const {
    mutate: fetchProfiles,
    data,
    isPending: isLoading,
  } = useGetAllUsersProfiles();

  const handleStatusChange = useCallback((value) => {
    setSelectedStatus(value);
    setCurrentPage(1);
  }, []);

  useEffect(() => {
    fetchProfiles({ page: currentPage - 1, pageSize: itemsPerPage });
  }, [currentPage, selectedStatus, fetchProfiles]);

  const filteredUsers = useMemo(() => {
    if (!data?.content) return [];

    return data.content.filter((user) => {
      if (selectedStatus !== "all" && user.gender !== selectedStatus)
        return false;
      return true;
    });
  }, [data, selectedStatus]);

  const totalPages = useMemo(() => {
    return data ? Math.ceil(data.totalRecords / itemsPerPage) : 1;
  }, [data]);

  const handleOpenDialog = useCallback((user) => {
    setSelectedUser(user);
    setOpenDialog(true);
  }, []);

  const handlePageChange = (event, page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalRecords = data?.totalRecords || 0;
  const startRecord = (currentPage - 1) * itemsPerPage + 1;
  const endRecord = Math.min(currentPage * itemsPerPage, totalRecords);

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 3.5 }, backgroundColor: "#F8FAFC", minHeight: "100%" }}>
      {/* Header Banner */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #800000 0%, #991B1B 60%, #700B10 100%)",
          borderRadius: "16px",
          p: { xs: 2.5, sm: 3 },
          mb: 3.5,
          color: "#ffffff",
          boxShadow: "0 8px 24px rgba(128, 0, 0, 0.16)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "1.45rem", sm: "1.75rem", md: "2rem" },
              letterSpacing: "-0.5px",
              mb: 0.5,
              color: "#ffffff !important",
            }}
          >
            All Profiles
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: "rgba(255, 255, 255, 0.9) !important", fontSize: "0.9rem" }}
          >
            Browse all verified members across communities and regions.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
          <GenderFilter
            selectedStatus={selectedStatus}
            handleStatusChange={handleStatusChange}
          />
        </Box>
      </Box>

      {isLoading && (
        <PageBlurLoader message="Loading member profiles..." />
      )}

      {!isLoading && filteredUsers?.length === 0 ? (
        <Box
          sx={{
            py: 8,
            px: 3,
            textAlign: "center",
            borderRadius: "16px",
            border: "1px dashed #CBD5E1",
            backgroundColor: "#ffffff",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#1E293B", mb: 1 }}>
            No records to display.
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748B" }}>
            No profiles match your selected filter criteria.
          </Typography>
        </Box>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)",
              lg: "repeat(4, 1fr)",
            },
            gap: { xs: 2.5, sm: 3 },
            width: "100%",
            alignItems: "stretch",
          }}
        >
          {filteredUsers.map((user) => {
            return (
              <UserCard
                key={user._id}
                profile={user}
                onViewMore={handleOpenDialog}
                showCancelButton={false}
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
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          isLoading={false}
        />
      )}

      {totalPages > 1 && (
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: "center",
            justifyContent: "space-between",
            p: { xs: 2, sm: 2.5 },
            mt: 4,
            borderRadius: "14px",
            backgroundColor: "#ffffff",
            border: "1px solid #E2E8F0",
            boxShadow: "0 2px 10px rgba(0, 0, 0, 0.04)",
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2" sx={{ color: "#475569", fontWeight: 600 }}>
              Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
            </Typography>
            <Typography variant="body2" sx={{ color: "#94A3B8" }}>
              •
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748B" }}>
              Showing {startRecord}–{endRecord} of {totalRecords} profiles
            </Typography>
          </Box>

          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={handlePageChange}
            shape="rounded"
            sx={{
              "& .MuiPaginationItem-root": {
                fontWeight: 600,
                fontSize: "0.88rem",
                borderRadius: "8px",
                border: "1px solid #E2E8F0",
                color: "#334155",
                transition: "all 0.2s ease",
                "&:hover": {
                  backgroundColor: "rgba(128, 0, 0, 0.08)",
                  borderColor: "#800000",
                  color: "#800000",
                },
                "&.Mui-selected": {
                  backgroundColor: "#800000 !important",
                  color: "#ffffff !important",
                  borderColor: "#800000",
                  fontWeight: 700,
                  boxShadow: "0 2px 8px rgba(128, 0, 0, 0.35)",
                  "&:hover": {
                    backgroundColor: "#660000 !important",
                  },
                },
              },
            }}
          />
        </Box>
      )}
    </Box>
  );
};

export default ViewAll;
