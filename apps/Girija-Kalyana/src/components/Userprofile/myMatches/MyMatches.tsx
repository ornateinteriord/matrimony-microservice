import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Pagination,
  Button,
  Chip,
  TextField,
  InputAdornment,
  Card,
} from "@mui/material";
import {
  Favorite,
  Search,
  PersonSearch,
  AutoAwesome,
  Tune,
} from "@mui/icons-material";
import { useGetMyMatches } from "../../api/User";
import ProfileDialog from "../ProfileDialog/ProfileDialog";
import PageBlurLoader from "../../common/PageBlurLoader";
import UserCard from "../../common/UserCard";
import { useNavigate } from "react-router-dom";

const MyMatches = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentTab, setCurrentTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const itemsPerPage = 8;
  const navigate = useNavigate();

  const {
    mutate: fetchProfiles,
    data,
    isPending: isUsersLoading,
  } = useGetMyMatches();

  const handleOpenDialog = useCallback((user) => {
    setSelectedUser(user);
    setOpenDialog(true);
  }, []);

  useEffect(() => {
    fetchProfiles({ page: currentPage - 1, pageSize: itemsPerPage });
  }, [currentPage, fetchProfiles]);

  const handlePageChange = (event, page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalRecords = data?.totalRecords || 0;
  const totalPages = useMemo(() => {
    return totalRecords > 0 ? Math.ceil(totalRecords / itemsPerPage) : 1;
  }, [totalRecords, itemsPerPage]);

  // Filter profiles locally by search query if user types in search box
  const filteredProfiles = useMemo(() => {
    if (!data?.content) return [];
    if (!searchQuery.trim()) return data.content;
    const q = searchQuery.toLowerCase();
    return data.content.filter((p) => {
      const name = `${p.first_name || ""} ${p.last_name || ""}`.toLowerCase();
      const caste = (p.caste || "").toLowerCase();
      const city = (p.city || "").toLowerCase();
      const occupation = (p.occupation || "").toLowerCase();
      const regNo = (p.registration_no || "").toLowerCase();
      return (
        name.includes(q) ||
        caste.includes(q) ||
        city.includes(q) ||
        occupation.includes(q) ||
        regNo.includes(q)
      );
    });
  }, [data?.content, searchQuery]);

  const startRecord = (currentPage - 1) * itemsPerPage + 1;
  const endRecord = Math.min(currentPage * itemsPerPage, totalRecords);

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3, md: 3.5 },
        backgroundColor: "#F8FAFC",
        minHeight: "100%",
      }}
    >
      {/* Executive Page Header Banner */}
      <Card
        sx={{
          background: "linear-gradient(135deg, #800000 0%, #991B1B 60%, #700B10 100%)",
          borderRadius: "16px",
          p: { xs: 2.5, sm: 3 },
          mb: 3.5,
          color: "#ffffff",
          boxShadow: "0 8px 24px rgba(128, 0, 0, 0.16)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Subtle decorative gold glow in background */}
        <Box
          sx={{
            position: "absolute",
            top: -40,
            right: -40,
            width: 180,
            height: 180,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(212, 175, 55, 0.25) 0%, rgba(212, 175, 55, 0) 70%)",
            pointerEvents: "none",
          }}
        />

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: { xs: "flex-start", md: "center" },
            justifyContent: "space-between",
            gap: 2,
            position: "relative",
            zIndex: 1,
          }}
        >
          <Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, mb: 0.75 }}>
              <AutoAwesome sx={{ color: "#D4AF37", fontSize: 28 }} />
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: "1.45rem", sm: "1.75rem", md: "2rem" },
                  letterSpacing: "-0.5px",
                  color: "#ffffff !important",
                }}
              >
                My Matches
              </Typography>
            </Box>
            <Typography
              variant="body2"
              sx={{
                color: "rgba(255, 255, 255, 0.85)",
                fontSize: { xs: "0.85rem", sm: "0.92rem" },
                maxWidth: 600,
              }}
            >
              Handpicked profiles matching your partner preferences, community & horoscope.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              flexWrap: "wrap",
            }}
          >
            <Chip
              label={`${totalRecords} Matching Profiles`}
              sx={{
                background: "rgba(255, 255, 255, 0.16)",
                backdropFilter: "blur(8px)",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "0.82rem",
                height: 32,
                borderRadius: "16px",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                px: 1,
              }}
            />
            <Button
              variant="contained"
              size="small"
              onClick={() => navigate("/user/search")}
              startIcon={<Tune sx={{ fontSize: 16 }} />}
              sx={{
                background: "#D4AF37",
                color: "#1F2937",
                fontWeight: 700,
                fontSize: "0.82rem",
                textTransform: "none",
                borderRadius: "10px",
                px: 2,
                py: 0.8,
                boxShadow: "0 3px 10px rgba(0, 0, 0, 0.2)",
                "&:hover": {
                  background: "#F59E0B",
                },
              }}
            >
              Adjust Preferences
            </Button>
          </Box>
        </Box>
      </Card>

      {/* Filter and Quick Search Toolbar */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          mb: 3,
        }}
      >
        <TextField
          size="small"
          placeholder="Filter matches by name, caste, city, or ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: "#800000", fontSize: 20 }} />
              </InputAdornment>
            ),
          }}
          sx={{
            width: { xs: "100%", sm: 360 },
            backgroundColor: "#ffffff",
            borderRadius: "10px",
            "& .MuiOutlinedInput-root": {
              borderRadius: "10px",
              "& fieldset": { borderColor: "#E2E8F0" },
              "&:hover fieldset": { borderColor: "#CBD5E1" },
              "&.Mui-focused fieldset": { borderColor: "#800000" },
            },
          }}
        />

        <Typography
          variant="body2"
          sx={{ color: "#64748B", fontWeight: 600, fontSize: "0.86rem" }}
        >
          {totalRecords > 0
            ? `Showing ${startRecord}–${endRecord} of ${totalRecords} profiles`
            : "No records to display"}
        </Typography>
      </Box>

      {/* Content Area */}
      {isUsersLoading ? (
        <PageBlurLoader message="Finding your matches..." />
      ) : filteredProfiles.length === 0 ? (
        <Card
          sx={{
            py: 8,
            px: 3,
            textAlign: "center",
            borderRadius: "16px",
            border: "1px dashed #CBD5E1",
            backgroundColor: "#ffffff",
            boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
          }}
        >
          <PersonSearch sx={{ fontSize: 60, color: "#94A3B8", mb: 1.5 }} />
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#1E293B", mb: 1 }}>
            No Matches Found
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: "#64748B", maxWidth: 450, mx: "auto", mb: 2.5 }}
          >
            {searchQuery
              ? `No profile matches your search "${searchQuery}". Try a different keyword.`
              : "We couldn't find matches strictly matching your criteria right now. Broaden your partner preferences to see more candidates."}
          </Typography>
          <Button
            variant="contained"
            onClick={() => {
              if (searchQuery) setSearchQuery("");
              else navigate("/user/search");
            }}
            sx={{
              background: "#800000",
              "&:hover": { background: "#660000" },
              textTransform: "none",
              fontWeight: 700,
              borderRadius: "10px",
              px: 3,
            }}
          >
            {searchQuery ? "Clear Search Filter" : "Explore All Profiles"}
          </Button>
        </Card>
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
          {filteredProfiles.map((user, idx) => (
            <UserCard
              key={`${user._id || user.registration_no || idx}-${idx}`}
              profile={user}
              onViewMore={handleOpenDialog}
              showCancelButton={false}
            />
          ))}
        </Box>
      )}

      {/* Luxury Modern Pagination Footer */}
      {totalPages > 1 && (
        <Card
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
              Showing {startRecord}–{endRecord} of {totalRecords} matches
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
        </Card>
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
    </Box>
  );
};

export default MyMatches;
