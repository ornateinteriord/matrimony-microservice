import React, { useState, useMemo, useCallback, useEffect } from "react";
import {
  Box,
  Typography,
  Pagination,
  Button,
  TextField,
  MenuItem,
  Drawer,
  FormControlLabel,
  Switch,
  Chip,
  Paper,
  InputAdornment,
  IconButton,
} from "@mui/material";
import {
  FilterList as FilterListIcon,
  Search as SearchIcon,
  Close as CloseIcon,
  RestartAlt as ResetIcon,
} from "@mui/icons-material";
import { useSearchParams } from "react-router-dom";
import { useGetAllUsersProfiles } from "../../api/User";
import ProfileDialog from "../ProfileDialog/ProfileDialog";
import PageBlurLoader from "../../common/PageBlurLoader";
import UserCard from "../../common/UserCard";

const itemsPerPage = 8;

const ViewAll = () => {
  const [searchParams] = useSearchParams();
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [currentTab, setCurrentTab] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const [filters, setFilters] = useState(() => ({
    gender: searchParams.get("gender") || "all",
    city: searchParams.get("city") || "",
    caste: searchParams.get("caste") || "",
    education: searchParams.get("education") || "",
    search: searchParams.get("search") || "",
    verifiedOnly: searchParams.get("verifiedOnly") === "true",
  }));

  const [draftFilters, setDraftFilters] = useState(filters);

  const {
    mutate: fetchProfiles,
    data,
    isPending: isLoading,
  } = useGetAllUsersProfiles();

  useEffect(() => {
    fetchProfiles({
      page: currentPage - 1,
      pageSize: itemsPerPage,
      gender: filters.gender,
      city: filters.city,
      caste: filters.caste,
      education: filters.education,
      search: filters.search,
      verifiedOnly: filters.verifiedOnly,
    });
  }, [currentPage, filters, fetchProfiles]);

  const profiles = useMemo(() => {
    return Array.isArray(data?.content) ? data.content : [];
  }, [data]);

  const totalPages = useMemo(() => {
    return data?.totalRecords ? Math.ceil(data.totalRecords / itemsPerPage) : 1;
  }, [data]);

  const handleOpenDialog = useCallback((user: any) => {
    setSelectedUser(user);
    setOpenDialog(true);
  }, []);

  const handlePageChange = (_event: any, page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const applyFilters = (next = draftFilters) => {
    setFilters(next);
    setCurrentPage(1);
    setFilterDrawerOpen(false);
  };

  const resetFilters = () => {
    const empty = {
      gender: "all",
      city: "",
      caste: "",
      education: "",
      search: "",
      verifiedOnly: false,
    };
    setDraftFilters(empty);
    setFilters(empty);
    setCurrentPage(1);
    setFilterDrawerOpen(false);
  };

  const activeFilterCount = [
    filters.gender !== "all",
    Boolean(filters.city.trim()),
    Boolean(filters.caste.trim()),
    Boolean(filters.education.trim()),
    Boolean(filters.search.trim()),
    filters.verifiedOnly,
  ].filter(Boolean).length;

  const totalRecords = data?.totalRecords || 0;
  const startRecord = totalRecords > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const endRecord = Math.min(currentPage * itemsPerPage, totalRecords);

  const FilterFormBody = (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <TextField
        size="small"
        fullWidth
        label="Search Name / ID"
        placeholder="e.g., S6401 or name"
        value={draftFilters.search}
        onChange={(e) => setDraftFilters((p) => ({ ...p, search: e.target.value }))}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: "#722F43", fontSize: 18 }} />
            </InputAdornment>
          ),
        }}
      />

      <TextField
        select
        size="small"
        fullWidth
        label="Looking For"
        value={draftFilters.gender}
        onChange={(e) => setDraftFilters((p) => ({ ...p, gender: e.target.value }))}
      >
        <MenuItem value="all">All Profiles</MenuItem>
        <MenuItem value="Bride">Bride Profiles</MenuItem>
        <MenuItem value="BrideGroom">Groom Profiles</MenuItem>
      </TextField>

      <TextField
        size="small"
        fullWidth
        label="City / State"
        placeholder="e.g., Bangalore, Mysore"
        value={draftFilters.city}
        onChange={(e) => setDraftFilters((p) => ({ ...p, city: e.target.value }))}
      />

      <TextField
        size="small"
        fullWidth
        label="Community / Caste"
        placeholder="Any Caste"
        value={draftFilters.caste}
        onChange={(e) => setDraftFilters((p) => ({ ...p, caste: e.target.value }))}
      />

      <TextField
        size="small"
        fullWidth
        label="Education"
        placeholder="e.g., B.E, MBA, MBBS"
        value={draftFilters.education}
        onChange={(e) => setDraftFilters((p) => ({ ...p, education: e.target.value }))}
      />

      <FormControlLabel
        control={
          <Switch
            checked={draftFilters.verifiedOnly}
            onChange={(e) => setDraftFilters((p) => ({ ...p, verifiedOnly: e.target.checked }))}
            color="primary"
          />
        }
        label={
          <Typography variant="body2" sx={{ fontWeight: 600, color: "#292323" }}>
            Verified Photos Only
          </Typography>
        }
      />

      <Box sx={{ display: "flex", gap: 1.25, pt: 0.5 }}>
        <Button
          fullWidth
          variant="contained"
          onClick={() => applyFilters()}
          sx={{ borderRadius: "9999px", minHeight: 44 }}
        >
          Apply Filters
        </Button>
        <Button
          variant="outlined"
          onClick={resetFilters}
          aria-label="Reset filters"
          sx={{ borderRadius: "9999px", minHeight: 44, minWidth: 44, px: 1.5 }}
        >
          <ResetIcon fontSize="small" />
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ p: { xs: 1.5, sm: 2.5, md: 3 }, backgroundColor: "#FAF6F0", minHeight: "100%" }}>
      {/* Royal Burgundy Banner */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #542030 0%, #722F43 65%, #8C4055 100%)",
          borderRadius: "18px",
          border: "1px solid rgba(196, 154, 85, 0.45)",
          p: { xs: 2.25, sm: 3 },
          mb: 3,
          color: "#FFFFFF",
          boxShadow: "0 10px 28px rgba(84, 32, 48, 0.16)",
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
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              fontSize: { xs: "1.5rem", sm: "1.85rem", md: "2.1rem" },
              mb: 0.5,
              color: "#FFFFFF",
            }}
          >
            Browse Profiles
          </Typography>
          <Typography variant="body2" sx={{ color: "rgba(250, 246, 240, 0.88)", fontSize: "0.9rem" }}>
            Discover verified members across communities, professions, and cities.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, width: { xs: "100%", sm: "auto" } }}>
          <Button
            variant="contained"
            startIcon={<FilterListIcon />}
            onClick={() => {
              setDraftFilters(filters);
              setFilterDrawerOpen(true);
            }}
            sx={{
              display: { xs: "inline-flex", lg: "none" },
              backgroundColor: "#C49A55",
              color: "#292323",
              borderRadius: "9999px",
              minHeight: 44,
              px: 2.5,
              fontWeight: 700,
              "&:hover": { backgroundColor: "#D6B77B" },
            }}
          >
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
          </Button>

          <Chip
            label={`${totalRecords} Profiles`}
            sx={{
              backgroundColor: "rgba(255,255,255,0.14)",
              color: "#FAF6F0",
              border: "1px solid rgba(214, 183, 123, 0.45)",
              fontWeight: 700,
            }}
          />
        </Box>
      </Box>

      {/* Main Responsive Layout: Desktop Sidebar + Grid */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "280px 1fr" },
          gap: 3,
          alignItems: "start",
        }}
      >
        {/* Desktop Filter Sidebar */}
        <Paper
          elevation={0}
          sx={{
            display: { xs: "none", lg: "block" },
            p: 2.5,
            borderRadius: "18px",
            border: "1px solid rgba(196, 154, 85, 0.36)",
            backgroundColor: "#FFFFFF",
            position: "sticky",
            top: 84,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
            <Typography
              variant="h6"
              sx={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, color: "#722F43" }}
            >
              Refine Matches
            </Typography>
            {activeFilterCount > 0 && (
              <Chip
                label={`${activeFilterCount} active`}
                size="small"
                sx={{ backgroundColor: "rgba(196, 154, 85, 0.2)", color: "#722F43", fontWeight: 700 }}
              />
            )}
          </Box>
          {FilterFormBody}
        </Paper>

        {/* Results Column */}
        <Box sx={{ minWidth: 0 }}>
          {activeFilterCount > 0 && (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2, alignItems: "center" }}>
              {filters.gender !== "all" && (
                <Chip
                  label={`Looking For: ${filters.gender === "Bride" ? "Bride" : "Groom"}`}
                  onDelete={() => {
                    const next = { ...filters, gender: "all" };
                    setDraftFilters(next);
                    applyFilters(next);
                  }}
                />
              )}
              {filters.city && (
                <Chip
                  label={`City: ${filters.city}`}
                  onDelete={() => {
                    const next = { ...filters, city: "" };
                    setDraftFilters(next);
                    applyFilters(next);
                  }}
                />
              )}
              {filters.caste && (
                <Chip
                  label={`Caste: ${filters.caste}`}
                  onDelete={() => {
                    const next = { ...filters, caste: "" };
                    setDraftFilters(next);
                    applyFilters(next);
                  }}
                />
              )}
              {filters.education && (
                <Chip
                  label={`Education: ${filters.education}`}
                  onDelete={() => {
                    const next = { ...filters, education: "" };
                    setDraftFilters(next);
                    applyFilters(next);
                  }}
                />
              )}
              {filters.verifiedOnly && (
                <Chip
                  label="Verified Photos Only"
                  onDelete={() => {
                    const next = { ...filters, verifiedOnly: false };
                    setDraftFilters(next);
                    applyFilters(next);
                  }}
                />
              )}
              <Button size="small" onClick={resetFilters} sx={{ color: "#722F43", fontWeight: 700 }}>
                Clear All
              </Button>
            </Box>
          )}

          {isLoading ? (
            <PageBlurLoader message="Loading member profiles..." />
          ) : profiles.length === 0 ? (
            <Box
              sx={{
                py: 7,
                px: 3,
                textAlign: "center",
                borderRadius: "18px",
                border: "1px dashed #C49A55",
                backgroundColor: "#FFFFFF",
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 700, color: "#292323", mb: 1 }}>
                No profiles match these filters
              </Typography>
              <Typography variant="body2" sx={{ color: "#77716E", mb: 2.5 }}>
                Try broadening your city, caste, or education criteria to view more members.
              </Typography>
              {activeFilterCount > 0 && (
                <Button variant="contained" onClick={resetFilters} sx={{ borderRadius: "9999px" }}>
                  Reset All Filters
                </Button>
              )}
            </Box>
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                  md: "repeat(3, minmax(0, 1fr))",
                },
                gap: { xs: 2, sm: 2.5 },
                width: "100%",
                alignItems: "stretch",
              }}
            >
              {profiles.map((user: any) => (
                <UserCard
                  key={user._id || user.registration_no}
                  profile={user}
                  onViewMore={handleOpenDialog}
                  showCancelButton={false}
                />
              ))}
            </Box>
          )}

          {totalPages > 1 && (
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: "center",
                justifyContent: "space-between",
                p: { xs: 2, sm: 2.5 },
                mt: 3.5,
                borderRadius: "16px",
                backgroundColor: "#FFFFFF",
                border: "1px solid #E8D8D0",
                gap: 2,
              }}
            >
              <Typography variant="body2" sx={{ color: "#77716E", fontWeight: 600 }}>
                Page <strong style={{ color: "#292323" }}>{currentPage}</strong> of{" "}
                <strong style={{ color: "#292323" }}>{totalPages}</strong> • Showing {startRecord}–{endRecord} of{" "}
                {totalRecords}
              </Typography>

              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={handlePageChange}
                shape="rounded"
                color="primary"
                siblingCount={0}
                boundaryCount={1}
                size="small"
              />
            </Box>
          )}
        </Box>
      </Box>

      {/* Mobile Filter Bottom Sheet */}
      <Drawer
        anchor="bottom"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: "20px 20px 0 0",
            backgroundColor: "#FAF6F0",
            p: 2.5,
            maxHeight: "85vh",
          },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Typography
            variant="h6"
            sx={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, color: "#722F43" }}
          >
            Filter Profiles
          </Typography>
          <IconButton onClick={() => setFilterDrawerOpen(false)} aria-label="Close filters">
            <CloseIcon />
          </IconButton>
        </Box>
        {FilterFormBody}
      </Drawer>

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

export default ViewAll;
