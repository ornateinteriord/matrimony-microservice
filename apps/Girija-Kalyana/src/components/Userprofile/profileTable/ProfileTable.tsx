import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  Box,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  Chip,
  Avatar,
  Typography,
  Button,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
  useTheme,
  useMediaQuery,
  Alert,
} from "@mui/material";
import {
  SearchRounded as SearchIcon,
  VisibilityRounded as ViewIcon,
  TableRowsRounded as TableViewIcon,
  GridViewRounded as GridViewIcon,
  FemaleRounded as FemaleIcon,
  MaleRounded as MaleIcon,
  FilterListRounded as FilterIcon,
} from "@mui/icons-material";
import { useGetAllUsersProfiles } from "../../api/User";
import { calculateAge, LoadingTextSpinner } from "../../../utils/common";
import ProfileDialog from "../ProfileDialog/ProfileDialog";
import UserCard from "../../common/UserCard";

export const ProfileTable: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [genderFilter, setGenderFilter] = useState<"all" | "female" | "male">("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Profile Dialog State
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [currentTab, setCurrentTab] = useState(0);

  const {
    mutate: fetchProfiles,
    data,
    isPending: isLoading,
    error,
  } = useGetAllUsersProfiles();

  useEffect(() => {
    fetchProfiles({ page, pageSize: rowsPerPage });
  }, [page, rowsPerPage, fetchProfiles]);

  const rawProfiles = useMemo(() => {
    return Array.isArray(data?.content) ? data.content : [];
  }, [data]);

  // Client-side search & gender filtering
  const filteredProfiles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return rawProfiles.filter((user: any) => {
      // Gender filter
      if (genderFilter !== "all") {
        const userGender = String(user.gender || "").toLowerCase();
        if (userGender !== genderFilter) return false;
      }

      if (!query) return true;

      const name = `${user.first_name || ""} ${user.last_name || ""} ${user.full_name || ""}`.toLowerCase();
      const regNo = String(user.registration_no || "").toLowerCase();
      const city = String(user.city || "").toLowerCase();
      const occupation = String(user.occupation || "").toLowerCase();
      const caste = String(user.caste || "").toLowerCase();

      return (
        name.includes(query) ||
        regNo.includes(query) ||
        city.includes(query) ||
        occupation.includes(query) ||
        caste.includes(query)
      );
    });
  }, [rawProfiles, searchTerm, genderFilter]);

  const handleOpenDialog = useCallback((user: any) => {
    setSelectedUser(user);
    setOpenDialog(true);
  }, []);

  const totalCount = data?.totalRecords || filteredProfiles.length;

  return (
    <Box sx={{ width: "100%", pb: 4 }}>
      {/* Page Header & View Toggle */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: "#1F2937", letterSpacing: "-0.2px" }}>
            Member Directory
          </Typography>
          <Typography variant="body2" sx={{ color: "#4B5563", mt: 0.5 }}>
            Explore verified matchmaking profiles with direct contact & compatibility details
          </Typography>
        </Box>

        {/* View Mode Switcher */}
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={(_, next) => next && setViewMode(next)}
          size="small"
          sx={{
            backgroundColor: "#FFFFFF",
            borderRadius: "8px",
            border: "1px solid #E5E7EB",
            "& .MuiToggleButton-root": {
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.85rem",
              px: 1.5,
              py: 0.5,
              color: "#4B5563",
              "&.Mui-selected": {
                backgroundColor: "#800000",
                color: "#FFFFFF",
                "&:hover": { backgroundColor: "#660000" },
              },
            },
          }}
        >
          <ToggleButton value="table">
            <TableViewIcon sx={{ fontSize: 18, mr: 0.5 }} /> Table
          </ToggleButton>
          <ToggleButton value="grid">
            <GridViewIcon sx={{ fontSize: 18, mr: 0.5 }} /> Cards
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Filter and Search Bar */}
      <Card
        sx={{
          p: 2,
          mb: 3,
          borderRadius: "10px",
          border: "1px solid #E5E7EB",
          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "stretch", md: "center" },
          justifyContent: "space-between",
          gap: 2,
          backgroundColor: "#FFFFFF",
        }}
      >
        {/* Search Input */}
        <TextField
          size="small"
          placeholder="Search by name, ID, city, caste..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "#9CA3AF", fontSize: 20 }} />
              </InputAdornment>
            ),
          }}
          sx={{
            flex: { xs: 1, md: "0 1 360px" },
            "& .MuiOutlinedInput-root": {
              borderRadius: "8px",
              "&.Mui-focused fieldset": { borderColor: "#800000" },
            },
          }}
        />

        {/* Gender Filter Chips */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <Typography variant="body2" sx={{ color: "#6B7280", fontWeight: 500, display: "flex", alignItems: "center", mr: 0.5 }}>
            <FilterIcon sx={{ fontSize: 16, mr: 0.5 }} /> Filter:
          </Typography>
          <Chip
            label="All"
            clickable
            onClick={() => setGenderFilter("all")}
            sx={{
              fontWeight: 600,
              fontSize: "0.82rem",
              backgroundColor: genderFilter === "all" ? "#800000" : "#F3F4F6",
              color: genderFilter === "all" ? "#FFFFFF" : "#4B5563",
              "&:hover": { backgroundColor: genderFilter === "all" ? "#660000" : "#E5E7EB" },
            }}
          />
          <Chip
            icon={<FemaleIcon sx={{ fontSize: "16px !important", color: genderFilter === "female" ? "#FFFFFF !important" : "#EC4899 !important" }} />}
            label="Brides"
            clickable
            onClick={() => setGenderFilter("female")}
            sx={{
              fontWeight: 600,
              fontSize: "0.82rem",
              backgroundColor: genderFilter === "female" ? "#800000" : "#F3F4F6",
              color: genderFilter === "female" ? "#FFFFFF" : "#4B5563",
              "&:hover": { backgroundColor: genderFilter === "female" ? "#660000" : "#E5E7EB" },
            }}
          />
          <Chip
            icon={<MaleIcon sx={{ fontSize: "16px !important", color: genderFilter === "male" ? "#FFFFFF !important" : "#2563EB !important" }} />}
            label="Grooms"
            clickable
            onClick={() => setGenderFilter("male")}
            sx={{
              fontWeight: 600,
              fontSize: "0.82rem",
              backgroundColor: genderFilter === "male" ? "#800000" : "#F3F4F6",
              color: genderFilter === "male" ? "#FFFFFF" : "#4B5563",
              "&:hover": { backgroundColor: genderFilter === "male" ? "#660000" : "#E5E7EB" },
            }}
          />
        </Box>
      </Card>

      {/* Content Region: Loading, Table, or Grid */}
      {isLoading ? (
        <LoadingTextSpinner text="Loading member profiles..." />
      ) : error ? (
        <Alert severity="error" sx={{ borderRadius: "8px", mb: 3 }}>
          Failed to load profiles: {(error as any)?.message || "Network error"}
        </Alert>
      ) : filteredProfiles.length === 0 ? (
        <Card sx={{ p: 6, textAlign: "center", borderRadius: "10px", border: "1px solid #E5E7EB" }}>
          <Typography variant="h6" sx={{ color: "#374151", fontWeight: 600 }}>
            No matching profiles found
          </Typography>
          <Typography variant="body2" sx={{ color: "#6B7280", mt: 1 }}>
            Try adjusting your search criteria or switching the gender filter.
          </Typography>
        </Card>
      ) : viewMode === "table" ? (
        <Card sx={{ border: "1px solid #E5E7EB", borderRadius: "10px", boxShadow: "0 1px 3px rgba(0,0,0,0.04)", overflow: "hidden" }}>
          <TableContainer>
            <Table>
              <TableHead sx={{ backgroundColor: "#F9FAFB" }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, color: "#4B5563", py: 1.75 }}>Member Details</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#4B5563" }}>Age / Height</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#4B5563" }}>Community / Caste</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#4B5563" }}>Occupation & Location</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#4B5563" }}>Tier</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: "#4B5563" }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProfiles.map((user: any) => {
                  const displayName = user.full_name || `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Member";
                  const age = calculateAge(user.date_of_birth) ?? user.age ?? "N/A";
                  const isPremium = user.type_of_user === "PremiumUser" || user.type_of_user === "SilverUser";

                  return (
                    <TableRow key={user._id || user.registration_no} hover sx={{ "&:last-child td": { border: 0 } }}>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                          <Avatar
                            src={user.image}
                            alt={displayName}
                            sx={{
                              width: 42,
                              height: 42,
                              backgroundColor: "#800000",
                              color: "#FFFFFF",
                              fontWeight: 700,
                              fontSize: "0.95rem",
                              border: "2px solid #E5E7EB",
                            }}
                          >
                            {displayName.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600, color: "#1F2937" }}>
                              {displayName}
                            </Typography>
                            <Typography variant="caption" sx={{ color: "#6B7280", letterSpacing: "0.5px" }}>
                              ID: {user.registration_no || "N/A"}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "#1F2937", fontWeight: 500 }}>
                          {age} yrs
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#6B7280" }}>
                          {user.height || "Height not specified"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "#1F2937" }}>
                          {user.caste || "Not specified"}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#6B7280" }}>
                          {user.religion || "Hindu"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "#1F2937" }}>
                          {user.occupation || "Not specified"}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "#6B7280" }}>
                          {[user.city, user.state].filter(Boolean).join(", ") || "Location N/A"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={user.type_of_user || "FreeUser"}
                          sx={{
                            fontWeight: 700,
                            fontSize: "0.72rem",
                            backgroundColor: isPremium ? "rgba(212, 175, 55, 0.15)" : "rgba(128, 0, 0, 0.08)",
                            color: isPremium ? "#92400E" : "#800000",
                            border: `1px solid ${isPremium ? "#FDE68A" : "rgba(128, 0, 0, 0.2)"}`,
                            borderRadius: "12px",
                          }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<ViewIcon sx={{ fontSize: "16px !important" }} />}
                          onClick={() => handleOpenDialog(user)}
                          sx={{
                            backgroundColor: "#800000",
                            color: "#FFFFFF",
                            fontWeight: 600,
                            textTransform: "none",
                            borderRadius: "6px",
                            px: 1.5,
                            py: 0.5,
                            fontSize: "0.8rem",
                            "&:hover": { backgroundColor: "#660000" },
                          }}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 20]}
            component="div"
            count={totalCount}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </Card>
      ) : (
        /* Card Grid View */
        <Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
                lg: "repeat(4, 1fr)",
              },
              gap: 3,
              justifyItems: "center",
            }}
          >
            {filteredProfiles.map((user: any) => (
              <UserCard
                key={user._id || user.registration_no}
                profile={user}
                onViewMore={() => handleOpenDialog(user)}
              />
            ))}
          </Box>

          <TablePagination
            rowsPerPageOptions={[8, 16, 24]}
            component="div"
            count={totalCount}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            sx={{ mt: 3 }}
          />
        </Box>
      )}

      {/* Profile Detail Dialog */}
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
    </Box>
  );
};

export default ProfileTable;
