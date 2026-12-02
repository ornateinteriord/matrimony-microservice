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
import TokenService from "../../token/tokenService";
import ProfileDialog from "../ProfileDialog/ProfileDialog";
import GenderFilter from "../../../utils/Filters/GenderFilter";
import PageBlurLoader from "../../common/PageBlurLoader";
import PageTitle from "../../UI/PageTitle";
import UserCard from "../../common/UserCard";
import { matchesGenderFilter, singleRowPaginationSx, sortProfilesByPhotoFirst } from "../../../utils/common";

const itemsPerPage = 8;

const ViewAll = () => {
  const isSmallScreen = useMediaQuery("(max-width:600px)");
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

  const handlePageChange = (event, page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalRecords = data?.totalRecords || 0;
  const startRecord = (currentPage - 1) * itemsPerPage + 1;
  const endRecord = Math.min(currentPage * itemsPerPage, totalRecords);

  return (
    <Box sx={{ p: { xs: 1.25, sm: 3, md: 3.5 }, backgroundColor: "#FAF6F0", minHeight: "100%" }}>
      {/* Maroon & Royal Gold Editorial Header Strip */}
      <Box
        sx={{
          backgroundColor: "#FFFFFF",
          borderRadius: "8px",
          px: { xs: 2, sm: 2.75 },
          py: { xs: 1.75, sm: 2.25 },
          mb: { xs: 2.5, sm: 3.25 },
          border: "1px solid rgba(128, 0, 0, 0.14)",
          borderTop: "4px solid #800000",
          boxShadow: "0 4px 16px rgba(128, 0, 0, 0.06)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
          position: "relative",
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
                color: "#800000 !important",
              }}
            >
              All Profiles
            </Typography>
            {totalRecords > 0 && (
              <Box
                component="span"
                sx={{
                  px: 1.15,
                  py: 0.25,
                  borderRadius: "4px",
                  backgroundColor: "#FFFBEB",
                  border: "1px solid rgba(212, 175, 55, 0.55)",
                  color: "#800000",
                  fontSize: "0.74rem",
                  fontWeight: 700,
                }}
              >
                {totalRecords} Verified
              </Box>
            )}
          </Box>
          <Typography
            variant="body2"
            sx={{ color: "#5C4D4D !important", fontSize: { xs: "0.84rem", sm: "0.9rem" } }}
          >
            Browse verified Kalyana profiles across communities and regions.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, width: { xs: "100%", sm: "auto" } }}>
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
            borderRadius: "8px",
            border: "1px dashed rgba(128, 0, 0, 0.25)",
            backgroundColor: "#ffffff",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#1E1B18", mb: 1 }}>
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
            p: { xs: 1.5, sm: 2.5 },
            mt: 4,
            borderRadius: "8px",
            backgroundColor: "#ffffff",
            border: "1px solid rgba(128, 0, 0, 0.14)",
            boxShadow: "0 2px 10px rgba(128, 0, 0, 0.04)",
            gap: { xs: 1.5, sm: 2 },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: 2 }, flexWrap: "wrap", justifyContent: "center" }}>
            <Typography variant="body2" sx={{ color: "#5C4D4D", fontWeight: 600 }}>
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
            siblingCount={isSmallScreen ? 0 : 1}
            boundaryCount={1}
            sx={singleRowPaginationSx}
          />
        </Box>
      )}
    </Box>
  );
};

export default ViewAll;
