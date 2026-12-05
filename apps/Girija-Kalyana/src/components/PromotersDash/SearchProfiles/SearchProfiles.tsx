import { useState, useMemo, useCallback } from "react";
import {
  Box,
  Typography,
  Button,
  Pagination,
  TextField,
} from "@mui/material";
import { FaSearch } from "react-icons/fa";
import { useGetPromoterSearchProfiles } from "../../api/Promoter";
import ProfileDialog from "../../Userprofile/ProfileDialog/ProfileDialog";
import AboutPop from "../../Userprofile/viewAll/popupContent/abouPop/AboutPop";
import FamilyPop from "../../Userprofile/viewAll/popupContent/familyPop/FamilyPop";
import EducationPop from "../../Userprofile/viewAll/popupContent/educationPop/EducationPop";
import LifeStylePop from "../../Userprofile/viewAll/popupContent/lifeStylePop/LifeStylePop";
import PreferencePop from "../../Userprofile/viewAll/popupContent/preferencePop/PreferencePop";
import OthersPop from "../../Userprofile/viewAll/popupContent/others/OthersPop";
import { LoadingTextSpinner } from "../../../utils/common";
import UserCard from "../../common/UserCard";

const itemsPerPage = 8;

const SearchProfiles = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentTab, setCurrentTab] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const { data = [], isFetching, refetch, isFetched } = useGetPromoterSearchProfiles(searchTerm);

  const handleSearch = () => {
    refetch();
  };
  
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const paginatedUsers = useMemo(() => {
    return data.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [data, currentPage]);

  const handleOpenDialog = useCallback((user) => {
    setSelectedUser(user);
    setOpenDialog(true);
  }, []);

  const renderDialogContent = () => {
    if (!selectedUser) return null;
    const contentMap = {
      0: <AboutPop userDetails={selectedUser} />,
      1: <FamilyPop userDetails={selectedUser} />,
      2: <EducationPop userDetails={selectedUser} />,
      3: <LifeStylePop userDetails={selectedUser} />,
      4: <PreferencePop userDetails={selectedUser} />,
      5: <OthersPop userDetails={selectedUser} />
    };
    return contentMap[currentTab] || null;
  };

  return (
    <Box sx={{ p: 0 }}>
      <Typography
        variant="h4"
        sx={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: { xs: "1.4rem", sm: "1.7rem" },
          color: "#881337",
          fontWeight: 700,
          mb: 2,
        }}
      >
        Search Member Profiles
      </Typography>
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-start",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "stretch", sm: "center" },
          gap: 1.5,
          mb: 3,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 1.25,
            width: { xs: "100%", md: "75%" },
          }}
        >
          <TextField
            size="small"
            fullWidth
            variant="outlined"
            placeholder="Search by name, email, or registration number"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
            sx={{ backgroundColor: "#FFFFFF" }}
          />
          <Button
            variant="contained"
            onClick={handleSearch}
            disabled={isFetching || !searchTerm.trim()}
            sx={{
              whiteSpace: "nowrap",
              textTransform: "none",
              minHeight: 42,
              px: 3,
              fontWeight: 700,
              borderRadius: "10px",
              backgroundColor: "#881337",
              "&:hover": { backgroundColor: "#9F1239" },
            }}
          >
            <FaSearch style={{ marginRight: 8 }} />
            Search
          </Button>
        </Box>
      </Box>

      {isFetching ? (
        <LoadingTextSpinner />
      ) : (
        <>
          <Box
            sx={{
              display: "grid",
              justifyItems: "stretch",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(auto-fill, minmax(270px, 1fr))",
              },
              gap: { xs: 2, sm: 2.5 },
            }}
          >
            {paginatedUsers?.length > 0 && paginatedUsers.map((user) => {
              return (
                <UserCard
                  key={user._id || user.registration_no}
                  profile={user}
                  onViewMore={handleOpenDialog}
                  showCancelButton={false}
                />
              )
            })}
          </Box>

          {selectedUser && (
            <ProfileDialog
              openDialog={openDialog}
              setOpenDialog={setOpenDialog}
              selectedUser={selectedUser}
              currentTab={currentTab}
              setCurrentTab={setCurrentTab}
              isLoading={false}
              renderDialogContent={renderDialogContent}
            />
          )}

          {data.length > 0 && (
            <Box display="flex" justifyContent={{ xs: "center", sm: "end" }} my={3}>
              <Pagination
                count={Math.ceil(data.length / itemsPerPage)}
                page={currentPage}
                shape="rounded"
                onChange={(_e, page) => setCurrentPage(page)}
                color="primary"
                siblingCount={0}
                boundaryCount={1}
                size={window.innerWidth < 600 ? "small" : "medium"}
              />
            </Box>
          )}

          {/* Show message if no results found */}
          {isFetched && paginatedUsers?.length === 0 && (
            <Box mt={4} textAlign="center">
              <Typography color="red">No users found matching the input</Typography>
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default SearchProfiles;
