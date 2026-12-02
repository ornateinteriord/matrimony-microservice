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
    <Box sx={{ p: { xs: 1.25, sm: 2.5, md: 3 }, backgroundColor: "#FDFBF7", minHeight: "100%" }}>
      {/* Warm Parchment Heritage Banner */}
      <Box
        sx={{
          backgroundColor: "#FFFDF7",
          borderRadius: "8px",
          p: { xs: 2, sm: 2.5 },
          mb: { xs: 2.5, sm: 3.5 },
          border: "1px solid #D6B98C",
          borderBottom: "3px solid #78350F",
          boxShadow: "0 2px 10px rgba(120, 53, 15, 0.05)",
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
                fontSize: { xs: "1.4rem", sm: "1.75rem", md: "2rem" },
                letterSpacing: "-0.4px",
                color: "#78350F",
              }}
            >
              Member Directory
            </Typography>
            {totalRecords > 0 && (
              <Box
                component="span"
                sx={{
                  px: 1.1,
                  py: 0.2,
                  borderRadius: "4px",
                  backgroundColor: "#78350F",
                  color: "#FEF3C7",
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
            sx={{ color: "#5C4033", fontSize: { xs: "0.84rem", sm: "0.92rem" } }}
          >
            Curated profiles rooted in tradition and family values.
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
            border: "1px dashed #C5A059",
            backgroundColor: "#FFFDF7",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#78350F", mb: 0.75 }}>
            No profiles to display
          </Typography>
          <Typography variant="body2" sx={{ color: "#5C4033" }}>
            Try adjusting your filter selection above.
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
            backgroundColor: "#FFFDF7",
            border: "1px solid rgba(197, 160, 89, 0.5)",
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", justifyContent: "center" }}>
            <Typography variant="body2" sx={{ color: "#5C4033", fontWeight: 600 }}>
              Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
            </Typography>
            <Typography variant="body2" sx={{ color: "#6B4F3E" }}>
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
                border: "1px solid rgba(197, 160, 89, 0.45)",
                color: "#5C4033",
                "&:hover": {
                  backgroundColor: "#FEF3C7",
                  borderColor: "#78350F",
                },
                "&.Mui-selected": {
                  backgroundColor: "#78350F !important",
                  color: "#FEF3C7 !important",
                  borderColor: "#78350F",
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
