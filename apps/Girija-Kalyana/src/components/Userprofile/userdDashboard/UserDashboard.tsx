import { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Divider,
  LinearProgress,
  Stack,
  Tooltip,
  Typography,
  Pagination,
  useMediaQuery,
  useTheme
} from "@mui/material";
import {
  Star,
  LocationOn,
  Favorite,
  Inbox,
  Send,
  Search,
  Person,
  AutoAwesome,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import TokenService from "../../token/tokenService";
import HomeUserTable from "../../userupgrade/HomeUserTable";
import { LoadingComponent, } from "../../../App";
import { isSilverOrPremiumUser } from "../../../utils/common";
import ProfileDialog from "../ProfileDialog/ProfileDialog";
import UserCard from "../../common/UserCard";
import PageBlurLoader from "../../common/PageBlurLoader";
import { useGetConnections, useGetMemberDetails } from "../../api/User";
import { get } from "../../api/authHooks";

const UserDashboard = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentTab, setCurrentTab] = useState(0);
  const itemsPerPage = 8; 
 const theme = useTheme();
const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const navigate = useNavigate();
  const [interestCounts, setInterestCounts] = useState({ received: 0, sent: 0, accepted: 0 });
  const registerNo = TokenService.getRegistrationNo();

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

  const {
    mutate: fetchConnections,
    data: connectionsData = {},
    isPending: isLoadingConnections,
    isError: isConnectionsError,
    error: connectionsError,
  } = useGetConnections();

useEffect(() => {
  fetchConnections({ 
    page: currentPage, 
    pageSize: itemsPerPage, 
    userId: registerNo 
  });
}, [currentPage, registerNo, fetchConnections]);

// Check for pending payment verification when component mounts
useEffect(() => {
  const clearPaymentState = () => {
    // Clear any existing processing flags
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith('processing_')) {
        localStorage.removeItem(key);
      }
    });
  };
  
  const checkPendingPayment = () => {
    // Check if user returned from payment by looking at URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const orderIdFromUrl = urlParams.get('order_id');
    const paymentStatus = urlParams.get('payment_status');
    
    // Handle case where user returned from Cashfree with literal placeholders
    // This happens when Cashfree doesn't properly replace the placeholders
    if (orderIdFromUrl && (orderIdFromUrl.includes('{order_id}') || orderIdFromUrl === '{order_id}' || 
        orderIdFromUrl.includes('KTAqpwFjFCDenUW6j_Yo1xEJv9-Y5Ng_42YTJk9YQt4N0EW7yy3nOgEpayment'))) {
      console.log('User returned from Cashfree with malformed order_id, clearing URL and redirecting to clean dashboard');
      // Clear URL parameters and redirect to clean dashboard
      window.history.replaceState({}, document.title, '/user/userDashboard');
      toast.info('Payment processing. If not redirected automatically, please refresh the page.');
      return;
    }
    
    // Handle case where user returned from Cashfree with literal placeholders in payment_status
    if (paymentStatus && (paymentStatus.includes('{payment_status}') || paymentStatus === '{payment_status}')) {
      console.log('User returned from Cashfree with malformed payment_status, treating as successful');
      // Clear URL parameters and process as successful payment
      window.history.replaceState({}, document.title, `/user/userDashboard?order_id=${orderIdFromUrl}&payment_status=SUCCESS`);
      // Reload to trigger the proper payment verification flow
      window.location.reload();
      return;
    }
    
    // Handle case where user returned from payment-redirect endpoint
    if (window.location.pathname.includes('/payment-redirect') && orderIdFromUrl) {
      console.log('User returned from payment-redirect endpoint');
      // The backend has already processed the payment, just verify it
      processPaymentVerification(orderIdFromUrl, 'SUCCESS');
      return;
    }
    
    // Handle case where user returned from Cashfree without completing payment
    if (orderIdFromUrl && !paymentStatus) {
      console.log('User returned from Cashfree without completing payment');
      toast.info('Payment was not completed. If you wish to proceed with payment, please try again.');
      
      // Clear URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);
      
      // Clear pending order data
      localStorage.removeItem('pendingOrderId');
      const orderTimestampKey = `orderTimestamp_${orderIdFromUrl}`;
      if (localStorage.getItem(orderTimestampKey)) {
        localStorage.removeItem(orderTimestampKey);
      }
      
      return;
    }
    
    // Only verify payment if:
    // 1. There's an order_id in URL with payment_status=success (indicating legitimate return)
    // 2. OR there's a pendingOrderId in localStorage with recent timestamp
    const pendingOrderId = localStorage.getItem('pendingOrderId');
    const orderTimestamp = localStorage.getItem(`orderTimestamp_${pendingOrderId}`);
    
    // Check if pendingOrderId is recent (within last 30 minutes)
    const isRecentOrder = orderTimestamp && 
      (Date.now() - parseInt(orderTimestamp)) < (30 * 60 * 1000);
    
    // Only proceed with verification if payment was actually successful
    if ((orderIdFromUrl && (paymentStatus === 'SUCCESS' || paymentStatus === 'success')) || (pendingOrderId && isRecentOrder)) {
      const orderId = orderIdFromUrl || pendingOrderId;
      processPaymentVerification(orderId, paymentStatus);
    } else {
      // Handle case where payment was attempted but failed
      if (orderIdFromUrl && paymentStatus && paymentStatus !== 'SUCCESS' && paymentStatus !== 'success') {
        console.log('User returned with failed payment status:', paymentStatus);
        toast.info('Payment was not completed. If you wish to proceed with payment, please try again.');
        
        // Report as incomplete payment
        reportIncompletePayment.mutate({
          orderId: orderIdFromUrl,
          description: `User returned with payment status: ${paymentStatus}`
        });
        
        // Clear URL parameters
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
      }
      
      // Clear old/stale data if no valid pending payment found
      if (pendingOrderId && !isRecentOrder) {
        console.log('Clearing stale order data:', pendingOrderId);
        localStorage.removeItem('pendingOrderId');
        localStorage.removeItem(`orderTimestamp_${pendingOrderId}`);
      }
      
      // Clear URL parameters if they exist but no payment_status
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.has('order_id') && !urlParams.has('payment_status')) {
        console.log('Clearing URL parameters without payment status');
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  };
  
  // Function to process payment verification
  const processPaymentVerification = (orderId, paymentStatus) => {
    // Validate order ID
    if (!orderId || orderId.includes('{') || orderId.includes('}')) {
      console.log('Invalid order ID, redirecting to clean dashboard');
      window.history.replaceState({}, document.title, '/user/userDashboard');
      toast.info('Payment processing. If not redirected automatically, please refresh the page.');
      return;
    }
    
    // Check if we're already processing this order to prevent infinite calls
    const processingKey = `processing_${orderId}`;
    if (localStorage.getItem(processingKey)) {
      console.log('Payment verification already in progress for:', orderId);
      return;
    }
    
    console.log('Found legitimate pending payment order:', orderId);
    
    // Mark as processing
    localStorage.setItem(processingKey, 'true');
    
    // Verify the payment
    verifyPayment.mutate(
      { orderId },
      {
        onSuccess: (response) => {
          console.log('Payment verification response:', response);
          
          // Clear processing flag
          localStorage.removeItem(processingKey);
          
          if (response.success) {
            // Clear pending order from localStorage
            localStorage.removeItem('pendingOrderId');
            localStorage.removeItem(`orderTimestamp_${orderId}`);
            // Clear URL parameters
            window.history.replaceState({}, document.title, window.location.pathname);
            // Refresh user profile to get updated subscription status
            setTimeout(() => {
              window.location.reload();
            }, 1000);
          } else if (response.orderStatus === 'PAID' && response.paymentStatus === 'SUCCESS') {
            // Already processed successfully
            toast.info("Payment already processed successfully.");
            
            // Clear pending order from localStorage
            localStorage.removeItem('pendingOrderId');
            localStorage.removeItem(`orderTimestamp_${orderId}`);
            // Clear URL parameters
            window.history.replaceState({}, document.title, window.location.pathname);
            // Refresh user profile to get updated subscription status
            setTimeout(() => {
              window.location.reload();
            }, 1000);
          } else if (response.orderStatus === 'PAID' && response.paymentStatus === 'NOT_ATTEMPTED') {
            // Special case: Order is PAID but payment status is NOT_ATTEMPTED
            // Report as incomplete payment and retry
            toast.info("Payment verification in progress...");
            
            // Report as incomplete payment
            reportIncompletePayment.mutate({
              orderId,
              description: "Order marked as PAID but payment status is NOT_ATTEMPTED"
            });
            
            // Retry verification after 3 seconds
            setTimeout(() => {
              retryPayment.mutate({ orderId });
            }, 3000);
          } else if (response.orderStatus === 'PAID' && response.paymentStatus === 'PENDING') {
            // Payment is processing, show message and retry after delay
            toast.info(response.message || "Payment is being processed. Checking again in a moment...");
            
            // Report as incomplete payment
            reportIncompletePayment.mutate({
              orderId,
              description: "Order marked as PAID but payment status is PENDING"
            });
            
            // Retry verification after 5 seconds
            setTimeout(() => {
              retryPayment.mutate({ orderId });
            }, 5000);
          } else if (response.orderStatus === 'PAID') {
            // Order is PAID but payment status is not SUCCESS - this might be a timing issue
            toast.info(response.message || "Payment verification in progress...");
            
            // Report as incomplete payment
            reportIncompletePayment.mutate({
              orderId,
              description: `Order marked as PAID but payment status is ${response.paymentStatus || 'unknown'}`
            });
            
            // Retry verification after 3 seconds
            setTimeout(() => {
              retryPayment.mutate({ orderId });
            }, 3000);
          } else {
            // Payment not completed or failed
            toast.info(response.message || 'Payment was not completed. If you wish to proceed with payment, please try again.');
            
            // Report as incomplete payment
            reportIncompletePayment.mutate({
              orderId,
              description: `Payment verification failed: ${response.message || 'Unknown error'}`
            });
            
            // Clear pending order even on error to avoid infinite retries
            localStorage.removeItem('pendingOrderId');
            localStorage.removeItem(`orderTimestamp_${orderId}`);
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        },
        onError: (error) => {
          console.error('Payment verification failed:', error);
          
          // Clear processing flag
          localStorage.removeItem(processingKey);
          
          // Report as incomplete payment
          if (orderId && !orderId.includes('{') && !orderId.includes('}')) {
            reportIncompletePayment.mutate({
              orderId,
              description: `Payment verification failed: ${error?.response?.data?.error || error.message}`
            });
          }
          
          // Show error message
          toast.error('Payment verification failed. Please contact support if the issue persists.');
          
          // Clear pending order even on error to avoid infinite retries
          localStorage.removeItem('pendingOrderId');
          localStorage.removeItem(`orderTimestamp_${orderId}`);
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      }
    );
  };
  
  // Only clear stale processing state, don't verify payments
  clearPaymentState();
}, []); // Empty dependency array to run only once


  useEffect(() => {
    if (isProfileError) toast.error(profileError.message);
    if (isConnectionsError) toast.error(connectionsError.message);
  }, [isProfileError, profileError, isConnectionsError, connectionsError]);

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };

  const handleOpenDialog = (user) => {
    setSelectedUser(user);
    setOpenDialog(true);
  };

  if (isLoadingProfile) return <LoadingComponent />;

  // Compute real profile completion percentage from existing profile fields
  const completionFields = [
    userProfile?.first_name || userProfile?.full_name,
    userProfile?.date_of_birth,
    userProfile?.height,
    userProfile?.city,
    userProfile?.educational_qualification,
    userProfile?.occupation,
    userProfile?.caste,
    userProfile?.gotra,
    userProfile?.rashi,
    userProfile?.nakshatra,
    userProfile?.image,
    userProfile?.from_age_preference,
  ];
  const filledCount = completionFields.filter((v) => v && String(v).trim() !== "").length;
  const profileCompletion = Math.round((filledCount / completionFields.length) * 100);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        padding: {
          xs: "12px 10px",
          sm: "16px 12px",
          md: "18px 8px",
        },
        mt: "0",
      }}
    >
      {/* Welcome & Profile Card Banner — Royal Burgundy */}
      <Box sx={{
        width: "100%",
        mb: 3,
        mt: 0.5,
        background: "linear-gradient(135deg, #542030 0%, #722F43 60%, #8C4055 100%)",
        borderRadius: "20px",
        border: "1px solid rgba(196, 154, 85, 0.45)",
        padding: { xs: "20px 18px", sm: "26px 28px" },
        boxShadow: "0 12px 32px rgba(84, 32, 48, 0.18)",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Subtle decorative gold ambient glow */}
        <Box
          sx={{
            position: "absolute",
            top: -50,
            right: -50,
            width: 220,
            height: 220,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(196, 154, 85, 0.24) 0%, rgba(196, 154, 85, 0) 70%)",
            pointerEvents: "none",
          }}
        />

        <Box sx={{
          display: "flex",
          flexDirection: { xs: "column", lg: "row" },
          alignItems: { xs: "flex-start", lg: "center" },
          justifyContent: "space-between",
          gap: 2.5,
          position: "relative",
          zIndex: 1,
        }}>
          {/* User Profile & Welcome Info */}
          <Box sx={{ display: "flex", alignItems: { xs: "flex-start", sm: "center" }, gap: { xs: 2, sm: 2.5 }, flex: 1 }}>
            {/* User Avatar with Gold Ring */}
            <Box sx={{ position: "relative", flexShrink: 0 }}>
              <Avatar
                src={userProfile?.image}
                alt={userProfile?.full_name || userProfile?.first_name || "User"}
                sx={{
                  width: { xs: 68, sm: 80 },
                  height: { xs: 68, sm: 80 },
                  border: "3px solid #C49A55",
                  boxShadow: "0 0 18px rgba(196, 154, 85, 0.4)",
                  backgroundColor: "#542030",
                  color: "#FAF6F0",
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontWeight: 700,
                  fontSize: { xs: "1.6rem", sm: "1.9rem" },
                }}
              >
                {(userProfile?.full_name || userProfile?.fullname || userProfile?.first_name || "U").charAt(0).toUpperCase()}
              </Avatar>
              {isSilverOrPremiumUser(userProfile?.type_of_user) && (
                <Tooltip title="Verified Premium Member">
                  <Box
                    sx={{
                      position: "absolute",
                      bottom: -2,
                      right: -2,
                      backgroundColor: "#C49A55",
                      borderRadius: "50%",
                      width: 24,
                      height: 24,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "2px solid #542030",
                    }}
                  >
                    <Star sx={{ fontSize: 14, color: "#292323" }} />
                  </Box>
                </Tooltip>
              )}
            </Box>

            {/* Welcome & Member Details */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                variant={isSmallScreen ? "h5" : "h4"}
                sx={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontWeight: 700,
                  color: "#FFFFFF",
                  fontSize: { xs: "1.35rem", sm: "1.75rem" },
                  mb: 0.75,
                }}
              >
                Welcome back,{" "}
                <span style={{ color: "#D6B77B" }}>
                  {userProfile?.full_name || userProfile?.fullname || `${userProfile?.first_name || "User"} ${userProfile?.last_name || ""}`.trim()}
                </span>
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Chip
                  label={`ID: ${userProfile?.registration_no || "GK-Member"}`}
                  size="small"
                  sx={{
                    height: 24,
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    backgroundColor: "#FAF6F0",
                    color: "#722F43",
                    borderRadius: "9999px",
                    fontFamily: "monospace",
                  }}
                />

                {[userProfile?.city, userProfile?.state].filter(Boolean).join(", ") && (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.4,
                      color: "rgba(250, 246, 240, 0.9)",
                    }}
                  >
                    <LocationOn sx={{ fontSize: 15, color: "#D6B77B" }} />
                    <Typography variant="body2" sx={{ fontSize: "0.84rem" }}>
                      {[userProfile?.city, userProfile?.state].filter(Boolean).join(", ")}
                    </Typography>
                  </Box>
                )}

                {isSilverOrPremiumUser(userProfile?.type_of_user) && (
                  <Chip
                    label={`★ ${userProfile?.type_of_user || "Premium Member"}`}
                    size="small"
                    sx={{
                      height: 24,
                      fontSize: "0.74rem",
                      fontWeight: 700,
                      backgroundColor: "#C49A55",
                      color: "#292323",
                      borderRadius: "9999px",
                      px: 0.75,
                    }}
                  />
                )}
              </Box>
            </Box>
          </Box>

          {/* Quick Stats Card */}
          <Box
            sx={{
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(214, 183, 123, 0.38)",
              borderRadius: "14px",
              padding: "14px 20px",
              display: "flex",
              alignItems: "center",
              gap: { xs: 2, sm: 3 },
              width: { xs: "100%", lg: "auto" },
              justifyContent: "space-around",
            }}
          >
            <Box sx={{ textAlign: "center", px: 0.5 }}>
              <Typography sx={{ color: "#E8D8D0", fontSize: "0.7rem", textTransform: "uppercase", fontWeight: 700, mb: 0.25 }}>
                Connections
              </Typography>
              <Typography sx={{ color: "#ffffff", fontSize: "1.35rem", fontWeight: 800 }}>
                {connectionsData?.totalRecords || 0}
              </Typography>
            </Box>
            <Divider orientation="vertical" flexItem sx={{ borderColor: "rgba(214, 183, 123, 0.28)" }} />
            <Box sx={{ textAlign: "center", px: 0.5 }}>
              <Typography sx={{ color: "#E8D8D0", fontSize: "0.7rem", textTransform: "uppercase", fontWeight: 700, mb: 0.25 }}>
                Membership
              </Typography>
              <Typography sx={{ color: isSilverOrPremiumUser(userProfile?.type_of_user) ? "#D6B77B" : "#ffffff", fontSize: "1.08rem", fontWeight: 700 }}>
                {userProfile?.type_of_user?.replace("User", "") || "Free"}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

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
        {!isSilverOrPremiumUser(userProfile?.type_of_user) && (
          <Box sx={{ width: "100%" }}>
            <HomeUserTable />
          </Box>
        )}

        <Box>
          <Box mb={2}>
            <Typography
              variant="h5"
              sx={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 700,
                fontSize: { xs: "1.35rem", sm: "1.6rem" },
                color: "#292323",
                textAlign: "left",
              }}
            >
              Connected Profiles
            </Typography>
          </Box>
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
              minHeight: 220,
            }}
          >
 {isLoadingConnections ? (
  <Box sx={{ gridColumn: "1 / -1" }}>
    <PageBlurLoader message="Loading interested profiles..." />
  </Box>
  ) : connectionsData?.connections?.length > 0 ? (
    connectionsData.connections.map((connection) => (
      <UserCard 
        key={connection._id}
        profile={connection.profile} 
        connection={connection}
        onViewMore={handleOpenDialog}
      />
    ))
  ) : (
    <Box sx={{ gridColumn: "1 / -1" }}>
      <Typography
        sx={{
          color: "#212121",
          fontSize: "17px",
          fontWeight: "bold",
          textAlign: "center",
          width: "100%",
        }}
      >
        No connections yet. Send or accept interest requests to see connections here.
      </Typography>
    </Box>
  )}
</Box>

          <Box display="flex" justifyContent={{ xs: "center", sm: "end" }} mt={3}>
            <Pagination
              count={Math.ceil((connectionsData?.totalRecords || 0) / itemsPerPage)}
              page={currentPage}
              onChange={handlePageChange}
              color="primary"
              shape="rounded"
              siblingCount={0}
              boundaryCount={1}
              size={isSmallScreen ? "small" : "medium"}
              sx={{
                visibility: connectionsData?.totalRecords > 0 ? 'visible' : 'hidden'
              }}
            />
          </Box>
        </Box>
      </Stack>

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




export default UserDashboard;