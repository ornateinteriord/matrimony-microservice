import { useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  Divider,
  Pagination,
  Paper,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  ExploreOutlined,
  FavoriteRounded,
  HandshakeOutlined,
} from "@mui/icons-material";
import { toast } from "../../../utils/toast";
import TokenService from "../../token/tokenService";
import HomeUserTable from "../../userupgrade/HomeUserTable";
import {
  useGetConnections,
  useGetMemberDetails,
  useInterestCountsQuery,
  useUserInteractionSets,
} from "../../api/User";
import { LoadingComponent } from "../../../App";
import { LoadingTextSpinner } from "../../../utils/common";
import ProfileDialog from "../ProfileDialog/ProfileDialog";
import UserCard from "../../common/UserCard";
import ProfileCompletionCard from "../../common/ProfileCompletionCard";
import { resolveMembershipStatus } from "../../../utils/membership";
import { SANGAM_TOKENS } from "../../../theme/theme";
import type { UserLayoutContext } from "../User/UserNavBar";

const UserDashboard = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const itemsPerPage = 6;
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const registerNo = TokenService.getRegistrationNo();
  const navigate = useNavigate();
  const outletCtx = useOutletContext<UserLayoutContext | null>();

  useEffect(() => {
    if (!registerNo) return;
    get(`/api/user/interest-counts/${registerNo}`)
      .then((res: any) => {
        if (res) {
          setInterestCounts({
            received: Number(res.received || 0),
            sent: Number(res.sent || 0),
            accepted: Number(res.accepted || 0),
          });
        }
      })
      .catch(() => {});
  }, [registerNo]);

  const {
    data: userProfile,
    isLoading: isLoadingProfile,
    isError: isProfileError,
    error: profileError,
  } = useGetMemberDetails(registerNo);

  const { data: counts } = useInterestCountsQuery(registerNo);
  const { data: interactionSets } = useUserInteractionSets(registerNo);

  const {
    mutate: fetchConnections,
    data: connectionsDataRaw = {},
    isPending: isLoadingConnections,
    isError: isConnectionsError,
    error: connectionsError,
  } = useGetConnections();
  const connectionsData: any = connectionsDataRaw || {};

  useEffect(() => {
    if (registerNo) {
      fetchConnections({
        page: currentPage,
        pageSize: itemsPerPage,
        userId: registerNo,
      });
    }
  }, [currentPage, registerNo, fetchConnections]);

  useEffect(() => {
    if (isProfileError && profileError) toast.error((profileError as any).message);
    if (isConnectionsError && connectionsError) toast.error((connectionsError as any).message);
  }, [isProfileError, profileError, isConnectionsError, connectionsError]);

  useEffect(() => {
    if (userProfile && userProfile.otherInfo === "Pending") {
      navigate("/user/complete-profile");
    }
  }, [userProfile, navigate]);

  const membership = useMemo(
    () => resolveMembershipStatus(userProfile, TokenService.getRole()),
    [userProfile]
  );

  const handleOpenDialog = (user: any) => {
    setSelectedUser(user);
    setOpenDialog(true);
  };

  if (isLoadingProfile) return <LoadingComponent />;

  const displayName =
    userProfile?.full_name ||
    userProfile?.fullname ||
    `${userProfile?.first_name || "Member"} ${userProfile?.last_name || ""}`.trim();

  return (
    <Box sx={{ py: { xs: 1, sm: 2 }, width: "100%" }}>
      {/* Editorial Hero Header */}
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          mb: 3,
          backgroundColor: SANGAM_TOKENS.midnightInk,
          borderRadius: "18px",
          border: "1px solid rgba(212, 175, 55, 0.28)",
          p: { xs: 2.25, sm: 3.5 },
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: "linear-gradient(90deg, #D4AF37 0%, #B4233C 60%, #D4AF37 100%)",
          }}
        />

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: { xs: "flex-start", md: "center" },
            justifyContent: "space-between",
            gap: 2.5,
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant={isSmallScreen ? "h5" : "h4"}
              sx={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 700,
                color: "#FFFFFF",
                fontSize: { xs: "1.45rem", sm: "1.9rem" },
                mb: 1,
              }}
            >
              Namaste,{" "}
              <span style={{ color: SANGAM_TOKENS.champagneGold }}>{displayName}</span>
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 2 }}>
              <Chip
                label={`ID: ${userProfile?.registration_no || "N/A"}`}
                size="small"
                className="ss-tabular"
                sx={{
                  backgroundColor: SANGAM_TOKENS.champagneGold,
                  color: SANGAM_TOKENS.inkPrimary,
                  fontWeight: 800,
                  fontSize: "0.74rem",
                }}
              />
              {(userProfile?.city || userProfile?.state) && (
                <Typography sx={{ color: "#CBD5E1", fontSize: "0.86rem" }}>
                  {[userProfile?.city, userProfile?.state].filter(Boolean).join(", ")}
                </Typography>
              )}
            </Box>

            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              <Button
                variant="contained"
                startIcon={<FavoriteRounded />}
                onClick={() => navigate("/user/MyMatches")}
                sx={{
                  backgroundColor: SANGAM_TOKENS.sindoorRose,
                  color: "#FFFFFF",
                  fontWeight: 700,
                  borderRadius: "10px",
                  "&:hover": { backgroundColor: SANGAM_TOKENS.sindoorHover },
                }}
              >
                Discover Matches
              </Button>
              <Button
                variant="outlined"
                startIcon={<ExploreOutlined />}
                onClick={() => navigate("/user/viewAll")}
                sx={{
                  borderColor: "rgba(255,255,255,0.28)",
                  color: "#FFFFFF",
                  borderRadius: "10px",
                  "&:hover": {
                    borderColor: SANGAM_TOKENS.champagneGold,
                    backgroundColor: "rgba(255,255,255,0.08)",
                  },
                }}
              >
                Browse All
              </Button>
            </Box>
          </Box>

          {/* Activity Quick Stats */}
          <Box
            sx={{
              backgroundColor: "rgba(255, 255, 255, 0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "14px",
              px: 2.25,
              py: 1.75,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-around",
              gap: { xs: 1.5, sm: 2.5 },
              width: { xs: "100%", md: "auto" },
            }}
          >
            <Box
              onClick={() => navigate("/user/myintrest")}
              sx={{ textAlign: "center", cursor: "pointer" }}
            >
              <Typography sx={{ color: "#CBD5E1", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase" }}>
                Incoming
              </Typography>
              <Typography className="ss-tabular" sx={{ color: "#FFFFFF", fontSize: "1.3rem", fontWeight: 800 }}>
                {counts?.received ?? 0}
              </Typography>
            </Box>
            <Divider orientation="vertical" flexItem sx={{ borderColor: "rgba(255,255,255,0.14)" }} />
            <Box sx={{ textAlign: "center" }}>
              <Typography sx={{ color: "#CBD5E1", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase" }}>
                Connected
              </Typography>
              <Typography className="ss-tabular" sx={{ color: "#FFFFFF", fontSize: "1.3rem", fontWeight: 800 }}>
                {connectionsData?.totalRecords ?? counts?.accepted ?? 0}
              </Typography>
            </Box>
            <Divider orientation="vertical" flexItem sx={{ borderColor: "rgba(255,255,255,0.14)" }} />
            <Box sx={{ textAlign: "center" }}>
              <Typography sx={{ color: "#CBD5E1", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase" }}>
                Tier
              </Typography>
              <Typography sx={{ color: SANGAM_TOKENS.champagneGold, fontSize: "1rem", fontWeight: 800 }}>
                {membership.displayTierLabel.replace(" Member", "")}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* Dashboard Quick Overview Row: Profile Completion + Real Interest Counts + Quick Shortcuts */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" },
          gap: 2,
          mb: 3,
        }}
      >
        {/* Profile Completion Card */}
        <Card
          className="gk-ornate-card"
          sx={{ p: 2.25, borderRadius: "16px", border: "1px solid rgba(196, 154, 85, 0.36)" }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#722F43" }}>
              Profile Completion
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "#292323" }}>
              {profileCompletion}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={profileCompletion}
            sx={{
              height: 8,
              borderRadius: 999,
              backgroundColor: "#E8D8D0",
              mb: 1.5,
              "& .MuiLinearProgress-bar": { backgroundColor: "#722F43", borderRadius: 999 },
            }}
          />
          <Button
            size="small"
            startIcon={<Person fontSize="small" />}
            onClick={() => navigate("/user/profile")}
            sx={{ color: "#722F43", fontWeight: 700, p: 0, minHeight: 28 }}
          >
            {profileCompletion < 100 ? "Complete Profile →" : "View My Profile →"}
          </Button>
        </Card>

        {/* Interests Received */}
        <Card
          className="gk-ornate-card"
          onClick={() => navigate("/user/myintrest")}
          sx={{ p: 2.25, borderRadius: "16px", border: "1px solid rgba(196, 154, 85, 0.36)", cursor: "pointer" }}
        >
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#77716E" }}>
              Interests Received
            </Typography>
            <Inbox sx={{ color: "#C49A55" }} />
          </Box>
          <Typography sx={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "1.85rem", fontWeight: 700, color: "#722F43" }}>
            {interestCounts.received}
          </Typography>
          <Typography variant="caption" sx={{ color: "#77716E" }}>
            Tap to review requests
          </Typography>
        </Card>

        {/* Interests Sent */}
        <Card
          className="gk-ornate-card"
          onClick={() => navigate("/user/myintrest")}
          sx={{ p: 2.25, borderRadius: "16px", border: "1px solid rgba(196, 154, 85, 0.36)", cursor: "pointer" }}
        >
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#77716E" }}>
              Interests Sent
            </Typography>
            <Send sx={{ color: "#722F43" }} />
          </Box>
          <Typography sx={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "1.85rem", fontWeight: 700, color: "#722F43" }}>
            {interestCounts.sent}
          </Typography>
          <Typography variant="caption" sx={{ color: "#77716E" }}>
            {interestCounts.accepted} accepted connections
          </Typography>
        </Card>

        {/* Recommended Matches Shortcut */}
        <Card
          className="gk-ornate-card"
          sx={{ p: 2.25, borderRadius: "16px", border: "1px solid rgba(196, 154, 85, 0.36)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}
        >
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#292323" }}>
              Discover Matches
            </Typography>
            <AutoAwesome sx={{ color: "#C49A55" }} />
          </Box>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              size="small"
              variant="contained"
              startIcon={<Favorite fontSize="small" />}
              onClick={() => navigate("/user/MyMatches")}
              sx={{ borderRadius: "9999px", fontSize: "0.78rem", minHeight: 34 }}
            >
              My Matches
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<Search fontSize="small" />}
              onClick={() => navigate("/user/viewAll")}
              sx={{ borderRadius: "9999px", fontSize: "0.78rem", minHeight: 34 }}
            >
              Browse All
            </Button>
          </Box>
        </Card>
      </Box>

      <Stack spacing={3}>
        {/* Profile Strength Progress Bar & Deep-Links */}
        <ProfileCompletionCard userProfile={userProfile} variant="card" />

        {/* Free User Explore Premium Card */}
        {membership.isFree && (
          <HomeUserTable
            userProfile={userProfile}
            receivedCount={counts?.received || 0}
            receivedProfiles={interactionSets?.receivedProfiles || []}
          />
        )}

        {/* Active Connections Section */}
        <Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1,
              mb: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <HandshakeOutlined sx={{ color: SANGAM_TOKENS.sindoorRose }} />
              <Typography
                variant="h5"
                sx={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: { xs: "1.25rem", sm: "1.45rem" },
                  fontWeight: 700,
                  color: SANGAM_TOKENS.inkPrimary,
                }}
              >
                Connected Profiles
              </Typography>
            </Box>
            <Button
              size="small"
              onClick={() => navigate("/user/myintrest")}
              sx={{ color: SANGAM_TOKENS.sindoorRose, fontWeight: 700 }}
            >
              Manage All Interests
            </Button>
          </Box>

          {isLoadingConnections ? (
            <LoadingTextSpinner />
          ) : connectionsData?.connections?.length > 0 ? (
            <Box
              sx={{
                display: "grid",
                width: "100%",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                  md: "repeat(2, minmax(0, 1fr))",
                  lg: "repeat(3, minmax(0, 1fr))",
                  xl: "repeat(4, minmax(0, 1fr))",
                },
                gap: { xs: 1.75, sm: 2.25 },
              }}
            >
              {connectionsData.connections.map((connection: any) => (
                <UserCard
                  key={connection._id}
                  profile={connection.profile}
                  viewerProfile={userProfile}
                  connection={connection}
                  onViewMore={handleOpenDialog}
                />
              ))}
            </Box>
          ) : (
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, sm: 4 },
                textAlign: "center",
                borderRadius: "16px",
                border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
                backgroundColor: SANGAM_TOKENS.card,
              }}
            >
              <Typography sx={{ fontWeight: 700, color: SANGAM_TOKENS.inkPrimary, mb: 0.75 }}>
                No mutual connections yet
              </Typography>
              <Typography sx={{ color: SANGAM_TOKENS.inkMuted, fontSize: "0.9rem", mb: 2 }}>
                Start swiping through curated matches or accept incoming requests to build connections.
              </Typography>
              <Button
                variant="contained"
                onClick={() => navigate("/user/MyMatches")}
                sx={{ backgroundColor: SANGAM_TOKENS.midnightInk }}
              >
                Open Match Deck
              </Button>
            </Paper>
          )}

          {connectionsData?.totalRecords > itemsPerPage && (
            <Box display="flex" justifyContent="center" mt={3}>
              <Pagination
                count={Math.ceil((connectionsData?.totalRecords || 0) / itemsPerPage)}
                page={currentPage}
                onChange={(_, value) => {
                  setCurrentPage(value);
                  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
                }}
                color="primary"
                shape="rounded"
                size={isSmallScreen ? "small" : "medium"}
              />
            </Box>
          )}
        </Box>
      </Stack>

      {selectedUser && (
        <ProfileDialog
          openDialog={openDialog}
          setOpenDialog={setOpenDialog}
          selectedUser={selectedUser}
          onExplorePremium={outletCtx?.openExplorePremium}
        />
      )}
    </Box>
  );
};

export default UserDashboard;
