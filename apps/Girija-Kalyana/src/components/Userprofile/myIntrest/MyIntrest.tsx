import { useEffect, useState } from "react";
import { Box, Paper, Tab, Tabs, Typography } from "@mui/material";
import Accepted from "./insidepage/accepted/Accepted";
import Requests from "./insidepage/requests/Request";
import Sent from "./sent/Sent";
import TokenService from "../../token/tokenService";
import { useInterestCountsQuery } from "../../api/User";
import { SANGAM_TOKENS } from "../../../theme/theme";

const MyInterest = () => {
  const registrationNo = TokenService.getRegistrationNo();
  const [tabValue, setTabValue] = useState(0);
  const [counts, setCounts] = useState({
    accepted: 0,
    requests: 0,
    sent: 0,
  });

  const { data: countsData, refetch: refetchCounts } =
    useInterestCountsQuery(registrationNo);

  useEffect(() => {
    if (countsData) {
      setCounts({
        requests: countsData.received || 0,
        sent: countsData.sent || 0,
        accepted: countsData.accepted || 0,
      });
    }
  }, [countsData]);

  const handleTabChange = (_event: any, newValue: number) => {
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
    <Box sx={{ py: { xs: 1, sm: 2 }, width: "100%" }}>
      <Box sx={{ mb: 2 }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: { xs: "1.45rem", sm: "1.85rem" },
            fontWeight: 700,
            color: SANGAM_TOKENS.inkPrimary,
          }}
        >
          Interests &amp; Connections
        </Typography>
        <Typography sx={{ fontSize: "0.84rem", color: SANGAM_TOKENS.inkMuted }}>
          Manage mutual connections, respond to incoming requests, and track sent interests.
        </Typography>
      </Box>

      <Tabs
        value={tabValue}
        onChange={handleTabChange}
        variant="scrollable"
        scrollButtons="auto"
        sx={{
          mb: 2,
          borderBottom: `1px solid ${SANGAM_TOKENS.sandBorder}`,
          "& .MuiTab-root": {
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.92rem",
            color: SANGAM_TOKENS.inkMuted,
            "&.Mui-selected": {
              color: SANGAM_TOKENS.sindoorRose,
              fontWeight: 700,
            },
          },
          "& .MuiTabs-indicator": {
            backgroundColor: SANGAM_TOKENS.sindoorRose,
            height: 3,
            borderRadius: "3px 3px 0 0",
          },
        }}
      >
        <Tab label={`Accepted (${counts.accepted})`} />
        <Tab label={`Requests (${counts.requests})`} />
        <Tab label={`Sent (${counts.sent})`} />
      </Tabs>

      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.5, sm: 2.5 },
          backgroundColor: SANGAM_TOKENS.card,
          borderRadius: "16px",
          border: `1px solid ${SANGAM_TOKENS.sandBorder}`,
        }}
      >
        {renderContents()}
      </Paper>
    </Box>
  );
};

export default MyInterest;
