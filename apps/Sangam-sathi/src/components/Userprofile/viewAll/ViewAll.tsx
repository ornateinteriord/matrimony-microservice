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
  useMediaQuery,
} from "@mui/material";

import { useGetAllUsersProfiles } from "../../api/User";
import ProfileDialog from "../ProfileDialog/ProfileDialog";
import GenderFilter from "../../../utils/Filters/GenderFilter";
import { LoadingTextSpinner, matchesGenderFilter, sortProfilesByPhotoFirst } from "../../../utils/common";
import UserCard from "../../common/UserCard";

const itemsPerPage = 8;

const ViewAll = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentTab, setCurrentTab] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStatus, setSelectedStatus] = useState("all");
  const isSmallScreen = useMediaQuery("(max-width:600px)");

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
    fetchProfiles({ page: currentPage - 1, pageSize: itemsPerPage, gender: selectedStatus });
  }, [currentPage, selectedStatus, fetchProfiles]);

  const filteredUsers = useMemo(() => {
    if (!data?.content) return [];

    const filtered = data.content.filter((user) => matchesGenderFilter(user.gender, selectedStatus));
    return sortProfilesByPhotoFirst(filtered);
  }, [data, selectedStatus]);

  const totalPages = useMemo(() => {
    return data ? Math.ceil(data.totalRecords / itemsPerPage) : 1;
  }, [data]);

  const handleOpenDialog = useCallback((user) => {
    setSelectedUser(user);
    setOpenDialog(true);
  }, []);

  const handlePageChange = (_e, page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalRecords = data?.totalRecords || 0;
  const startRecord = totalRecords === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endRecord = Math.min(currentPage * itemsPerPage, totalRecords);

  return (
    <Box sx={{ p: { xs: 1.25, sm: 2.5, md: 3 }, backgroundColor: "#F1F5F9", minHeight: "100%" }}>
      {/* Clean Light Toolbar Header */}
      <Box
        sx={{
          backgroundColor: "#FFFFFF",
          borderRadius: "8px",
          p: { xs: 2, sm: 2.5 },
          mb: { xs: 2.5, sm: 3.5 },
          border: "1px solid #E2E8F0",
          borderLeft: "4px solid #1E40AF",
          boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
        }}
      >
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, flexWrap: "wrap", mb: 0.4 }}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                fontSize: { xs: "1.35rem", sm: "1.65rem", md: "1.85rem" },
                letterSpacing: "-0.4px",
                color: "#0B192C",
              }}
            >
              Browse Members
            </Typography>
            {totalRecords > 0 && (
              <Box
                component="span"
                sx={{
                  px: 1.1,
                  py: 0.2,
                  borderRadius: "4px",
                  backgroundColor: "#EFF6FF",
                  border: "1px solid #BFDBFE",
                  color: "#1E40AF",
                  fontSize: "0.74rem",
                  fontWeight: 700,
                }}
              >
                {totalRecords} Profiles
              </Box>
            )}
          </Box>
          <Typography
            variant="body2"
            sx={{ color: "#64748B", fontSize: { xs: "0.84rem", sm: "0.9rem" } }}
          >
            Explore active Sangam Sathi profiles filtered to your preferences.
          </Typography>
        </Box>

        <Box sx={{ width: { xs: "100%", sm: "auto" } }}>
          <GenderFilter
            selectedStatus={selectedStatus}
            handleStatusChange={handleStatusChange}
          />
        </Box>
      </Box>

      {!isLoading && filteredUsers?.length === 0 ? (
        <Box
          sx={{
            py: 8,
            px: 3,
            textAlign: "center",
            borderRadius: "8px",
            border: "1px dashed #CBD5E1",
            backgroundColor: "#ffffff",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#0F172A", mb: 0.75 }}>
            No profiles found
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748B" }}>
            Try changing the filter to view all active members.
          </Typography>
        </Box>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, minmax(0, 1fr))",
              sm: "repeat(2, minmax(0, 1fr))",
              md: "repeat(3, minmax(0, 1fr))",
              xl: "repeat(4, minmax(0, 1fr))",
            },
            gap: { xs: 1.25, sm: 2.5, md: 3 },
            width: "100%",
            alignItems: "stretch",
          }}
        >
          {filteredUsers.map((user) => (
            <UserCard
              key={user._id || user.registration_no}
              profile={user}
              onViewMore={handleOpenDialog}
              showCancelButton={false}
            />
          ))}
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
            borderRadius: "8px",
            backgroundColor: "#ffffff",
            border: "1px solid #E2E8F0",
            boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", justifyContent: "center" }}>
            <Typography variant="body2" sx={{ color: "#334155", fontWeight: 600 }}>
              Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748B" }}>
              Showing {startRecord} to {endRecord} of {totalRecords} profiles
            </Typography>
          </Box>

          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={handlePageChange}
            shape="rounded"
            size={isSmallScreen ? "small" : "medium"}
            sx={{
              "& .MuiPaginationItem-root": {
                fontWeight: 600,
                borderRadius: "6px",
                border: "1px solid #E2E8F0",
                color: "#334155",
                "&:hover": {
                  backgroundColor: "#EFF6FF",
                  borderColor: "#1E40AF",
                },
                "&.Mui-selected": {
                  backgroundColor: "#1E40AF !important",
                  color: "#ffffff !important",
                  borderColor: "#1E40AF",
                  fontWeight: 700,
                },
              },
            }}
          />
        </Box>
      )}

      {isLoading && <LoadingTextSpinner />}
    </Box>
  );
};

export default ViewAll;
