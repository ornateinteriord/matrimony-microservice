import React, { useState, useMemo, useCallback } from "react";
import {
  Box,
  Typography,
  Button,
  Pagination,
  TextField,
  Paper,
  InputAdornment,
} from "@mui/material";
import { FaSearch } from "react-icons/fa";
import { useGetSearchProfiles } from "../../api/User";
import ProfileDialog from "../ProfileDialog/ProfileDialog";
import { LoadingTextSpinner } from "../../../utils/common";
import UserCard from "../../common/UserCard";

const itemsPerPage = 8;

const Search = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [currentTab, setCurrentTab] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const { data = [], isFetching, refetch, isFetched } = useGetSearchProfiles(searchTerm);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchTerm.trim()) return;
    setCurrentPage(1);
    refetch();
  };

  const paginatedUsers = useMemo(() => {
    return data.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [data, currentPage]);

  const handleOpenDialog = useCallback((user: any) => {
    setSelectedUser(user);
    setOpenDialog(true);
  }, []);

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2.5, md: 3 }, backgroundColor: "#FAF6F0", minHeight: "100%" }}>
      <Paper
        elevation={0}
        sx={{
          background: "linear-gradient(135deg, #542030 0%, #722F43 65%, #8C4055 100%)",
          borderRadius: "18px",
          border: "1px solid rgba(196, 154, 85, 0.42)",
          p: { xs: 2.25, sm: 3 },
          mb: 3,
          color: "#FFFFFF",
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: { xs: "1.45rem", sm: "1.85rem" },
            fontWeight: 700,
            color: "#FFFFFF",
            mb: 0.5,
          }}
        >
          Search Profiles
        </Typography>
        <Typography variant="body2" sx={{ color: "rgba(250, 246, 240, 0.85)", mb: 2 }}>
          Search by member name, registration ID (e.g., S6401), city, caste, occupation, or email.
        </Typography>

        <Box
          component="form"
          onSubmit={handleSearch}
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 1.25,
            maxWidth: 760,
          }}
        >
          <TextField
            size="medium"
            fullWidth
            variant="outlined"
            placeholder="Enter name, registration number, city, or caste..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <FaSearch color="#722F43" size={16} />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                backgroundColor: "#FFFFFF",
                borderRadius: "9999px",
                minHeight: 46,
              },
            }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={isFetching || !searchTerm.trim()}
            sx={{
              backgroundColor: "#C49A55",
              color: "#292323",
              borderRadius: "9999px",
              minHeight: 46,
              px: 3.5,
              fontWeight: 700,
              whiteSpace: "nowrap",
              "&:hover": { backgroundColor: "#D6B77B" },
            }}
          >
            Search
          </Button>
        </Box>
      </Paper>

      {isFetching ? (
        <LoadingTextSpinner />
      ) : (
        <>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                md: "repeat(3, minmax(0, 1fr))",
                lg: "repeat(4, minmax(0, 1fr))",
              },
              gap: { xs: 2, sm: 2.5 },
            }}
          >
            {paginatedUsers?.length > 0 &&
              paginatedUsers.map((user: any) => (
                <UserCard
                  key={user._id || user.registration_no}
                  profile={user}
                  onViewMore={handleOpenDialog}
                  showCancelButton={false}
                />
              ))}
          </Box>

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

          {data.length > itemsPerPage && (
            <Box display="flex" justifyContent="center" my={3}>
              <Pagination
                count={Math.ceil(data.length / itemsPerPage)}
                page={currentPage}
                shape="rounded"
                onChange={(_e, page) => setCurrentPage(page)}
                color="primary"
                siblingCount={0}
                boundaryCount={1}
                size="small"
              />
            </Box>
          )}

          {isFetched && paginatedUsers?.length === 0 && (
            <Paper
              elevation={0}
              sx={{
                mt: 2,
                p: 5,
                textAlign: "center",
                borderRadius: "16px",
                border: "1px dashed #C49A55",
              }}
            >
              <Typography variant="h6" sx={{ color: "#292323", fontWeight: 700, mb: 0.5 }}>
                No matching profiles found
              </Typography>
              <Typography variant="body2" sx={{ color: "#77716E" }}>
                Try another keyword, city, caste, or registration ID.
              </Typography>
            </Paper>
          )}
        </>
      )}
    </Box>
  );
};

export default Search;
