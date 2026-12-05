import { useEffect, useState } from "react";
import { Box, Tab, Tabs, Typography } from "@mui/material";
import Accepted from "./insidepage/accepted/Accepted";
import Requests from "./insidepage/requests/Request";
import Sent from "./sent/Sent";
import TokenService from "../../token/tokenService";
import { useGetInterestCounts } from "../../api/User";
import PageTitle from "../../UI/PageTitle";

const MyInterest = () => {
  const registrationNo = TokenService.getRegistrationNo();
  const [tabValue, setTabValue] = useState(0);
  const [counts, setCounts] = useState({
    accepted: 0,
    requests: 0,
    sent: 0,
  });

  const { data: countsData, refetch: refetchCounts } =
    useGetInterestCounts(registrationNo);

  useEffect(() => {
    if (countsData) {
      setCounts({
        requests: countsData.received || 0,
        sent: countsData.sent || 0,
        accepted: countsData.accepted || 0,
      });
    }
  }, [countsData]);

  const handleTabChange = (event, newValue) => {
    if (event && typeof event.preventDefault === "function") {
      event.preventDefault();
    }
    setTabValue(newValue);
  };

  const renderContents = () => {
    switch (tabValue) {
      case 0:
        return <Accepted refetchCounts={refetchCounts} />;
      case 1:
        return <Requests refetchCounts={refetchCounts} />;
      case 2:
        return <Sent refetchCounts={refetchCounts} />;
      default:
        return null;
    }
  };

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2.5, md: 3 },
        backgroundColor: "#FAF6F0",
        minHeight: "100vh",
      }}
    >
      <Typography
        variant="h4"
        sx={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: { xs: "1.45rem", sm: "1.85rem" },
          color: "#722F43",
          mt: 0.5,
          mb: 2,
          fontWeight: 700,
        }}
      >
        Interested Profiles
      </Typography>

      <Tabs
        value={tabValue}
        onChange={handleTabChange}
        variant="scrollable"
        scrollButtons="auto"
        sx={{
          mb: 2,
          backgroundColor: "#FFFFFF",
          borderRadius: "14px",
          border: "1px solid #E8D8D0",
          px: 1,
          "& .MuiTab-root": {
            fontWeight: 600,
            color: "#77716E",
            minHeight: 46,
            "&:hover": {
              backgroundColor: "rgba(114, 47, 67, 0.06)",
              color: "#722F43",
            },
          },
          "& .Mui-selected": {
            color: "#722F43 !important",
            fontWeight: 700,
          },
          "& .MuiTabs-indicator": {
            backgroundColor: "#722F43",
            height: 3,
          },
        }}
      >
        <Tab label={`Accepted (${counts.accepted})`} />
        <Tab label={`Requests (${counts.requests})`} />
        <Tab label={`Sent (${counts.sent})`} />
      </Tabs>

      {/* Content Section */}
      <Box
        sx={{
          p: { xs: 1.5, sm: 2.5 },
          backgroundColor: "#FFFFFF",
          borderRadius: "16px",
          border: "1px solid rgba(196, 154, 85, 0.36)",
          color: "#292323",
        }}
      >
        {renderContents()}
      </Box>
    </Box>
  );
};

export default MyInterest;
