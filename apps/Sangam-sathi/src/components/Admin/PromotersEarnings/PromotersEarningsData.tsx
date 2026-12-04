import React, { useState, useMemo } from "react";
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
} from "@mui/material";
import { FaSearch } from "react-icons/fa";
import PaginationDataTable from "../../common/PaginationDataTable";

import {
  customStyles,
  getPromotersEarningsColumns,
} from "../../../utils/DataTableColumnsProvider";
import { usePromotersEarnings } from "../../api/Admin";
import { LoadingTextSpinner } from "../../../utils/common";
import TransactionDetailsDialog from "./TransactionDetailsDialog";

const PromotersEarningsData = ({ embedded = false }: { embedded?: boolean }) => {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedPromoter, setSelectedPromoter] = useState(null);

  const {
    data: { aggregatedEarnings = [] } = {},
    isLoading,
    isError,
    error,
  } = usePromotersEarnings();

  const handleDetailsClick = (row) => {
    setSelectedPromoter(row);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedPromoter(null);
  };

  const filteredRows = aggregatedEarnings.filter((data) => {
    const searchTerm = search.toLowerCase();
    return (
      search === "" ||
      data?.referal_by?.toLowerCase().includes(searchTerm) ||
      data?.emails?.some((email) => email?.toLowerCase().includes(searchTerm)) ||
      data?.mobiles?.some((mobile) => mobile?.toLowerCase().includes(searchTerm))
    );
  });

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
  };

  return (
    <Box sx={{ p: embedded ? 0 : { xs: 1.5, sm: 2.5 } }}>
      {!embedded && (
        <Typography
          variant="h4"
          fontWeight={700}
          sx={{
            fontFamily: "'Outfit', sans-serif",
            color: "#0B192C",
            textAlign: { xs: "center", sm: "left" },
            mb: 2,
          }}
        >
          Promoters Earning
        </Typography>
      )}

      <TextField
        size="small"
        label="Search"
        variant="outlined"
        placeholder="Search by promoter code, email, mobile"
        value={search}
        onChange={handleSearchChange}
        sx={{ width: { xs: "100%", sm: 340 }, mb: 1 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <FaSearch />
            </InputAdornment>
          ),
        }}
      />

      <PaginationDataTable
        columns={getPromotersEarningsColumns(handleDetailsClick)}
        data={filteredRows}
        paginationServer={false}
        rowsPerPageOptions={[6, 10, 15, 20]}
        noDataComponent={
          <Typography padding={3} textAlign="center">
            {isError ? error.message : "No records found"}
          </Typography>
        }
        customStyles={customStyles}
        isLoading={isLoading}
        progressComponent={<LoadingTextSpinner />}
      />

      <TransactionDetailsDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        promoterCode={selectedPromoter?.referal_by}
      />
    </Box>
  );
};

export default PromotersEarningsData;
