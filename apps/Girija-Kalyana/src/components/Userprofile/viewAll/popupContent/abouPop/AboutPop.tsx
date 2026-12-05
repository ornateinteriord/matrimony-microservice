import React, { useState } from "react";
import {
  Box,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
} from "@mui/material";
import ExplorePremiumSheet from "../../../../common/ExplorePremiumSheet";
import { SANGAM_TOKENS } from "../../../../../theme/theme";

const PremiumButton = ({ onClick }: { onClick: () => void }) => (
  <Button
    onClick={onClick}
    variant="contained"
    size="small"
    sx={{
      textTransform: "none",
      backgroundColor: SANGAM_TOKENS.champagneGold,
      color: SANGAM_TOKENS.inkPrimary,
      fontWeight: 700,
      borderRadius: "8px",
      "&:hover": {
        backgroundColor: "#C49B26",
      },
    }}
  >
    Upgrade to View
  </Button>
);

const AboutPop = ({ userDetails }: { userDetails: any }) => {
  const [dialogOpen, setDialogOpen] = useState(false);

  if (!userDetails || Object.keys(userDetails).length === 0) {
    return <Typography>No user details available.</Typography>;
  }

  return (
    <Box sx={{ p: 2, backgroundColor: SANGAM_TOKENS.parchment, borderRadius: "12px" }}>
      <Stack spacing={2}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          User Information
        </Typography>
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{ border: `1px solid ${SANGAM_TOKENS.sandBorder}` }}
        >
          <Table>
            <TableBody>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, width: 150 }}>Full Name</TableCell>
                <TableCell>{`${userDetails?.first_name || "N/A"} ${userDetails?.last_name || ""}`}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Date of Birth</TableCell>
                <TableCell>{userDetails?.date_of_birth || "N/A"}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Marital Status</TableCell>
                <TableCell>{userDetails?.marital_status || "N/A"}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Language</TableCell>
                <TableCell>{userDetails?.mother_tounge || userDetails?.mother_tongue || "N/A"}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Address</TableCell>
                <TableCell>{userDetails?.address || "N/A"}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Contact No</TableCell>
                <TableCell>
                  {userDetails?.mobile_no || (
                    <PremiumButton onClick={() => setDialogOpen(true)} />
                  )}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                <TableCell>
                  {userDetails?.email_id || (
                    <PremiumButton onClick={() => setDialogOpen(true)} />
                  )}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Stack>

      <ExplorePremiumSheet
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </Box>
  );
};

export default AboutPop;
