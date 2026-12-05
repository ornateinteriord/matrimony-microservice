import React, { useEffect, useState } from "react";
import {
  Box,
  TextField,
  Typography,
  InputAdornment,
} from "@mui/material";
import { FaSearch } from "react-icons/fa";
import { getAllAssistanceTransactions } from "../../api/Admin";
import PaginationDataTable from "../../common/PaginationDataTable";
import {
  customStyles,
  getAssistanceOnlineTransactionDataColumns,
} from "../../../utils/DataTableColumnsProvider";
import { toast } from "../../../utils/toast";
import { LoadingTextSpinner } from "../../../utils/common";

const AssistanceOnlineTransactionData = ({ embedded = false }: { embedded?: boolean }) => {
  const {
    data: transactions = [],
    isLoading,
    isError,
    error,
  } = getAllAssistanceTransactions();
  const [search, setSearch] = useState("");

  console.log(transactions);
  const handleSearch = (event) => {
    setSearch(event.target.value);
  };

  useEffect(() => {
    if (isError) {
      toast.error(error.message);
    }
  }, [isError, error]);
  // Filter rows based on search
  const filteredRows = transactions.filter((data) => {
    if (!search) return true;

    const searchTerm = search.toLowerCase();
    const fieldsToSearch = [
      data?.date,
      data?.username,
      data?.registration_no,
      data?.bank_ref_no,
      data?.mode,
      data?.amount,
    ];

    return fieldsToSearch.some(
      (field) => field && field.toString().toLowerCase().includes(searchTerm)
    );
  });

  return (
    <Box sx={{ p: embedded ? 0 : { xs: 1.5, sm: 2.5 } }}>
      {!embedded && (
        <Typography
          variant="h4"
          fontWeight={700}
          sx={{
            fontFamily: "'Outfit', sans-serif",
            color: "#881337",
            textAlign: { xs: "center", sm: "left" },
            mb: 2,
          }}
        >
          Assistance Transaction
        </Typography>
      )}

      {/* Controls */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          mb: 1,
        }}
      >
        {/* Search */}
        <TextField
          size="small"
          placeholder="Search user"
          label="Search"
          variant="outlined"
          value={search}
          onChange={handleSearch}
          sx={{ width: { xs: "100%", sm: 320 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FaSearch />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* Table */}
      <PaginationDataTable
        columns={getAssistanceOnlineTransactionDataColumns()}
        data={filteredRows}
        customStyles={customStyles}
        paginationServer={false}
        rowsPerPageOptions={[6, 10, 15, 20]}
        noDataComponent={
          <Typography padding={3} textAlign="center">
            No users found matching your criteria.
          </Typography>
        }
        isLoading={isLoading}
        progressComponent={<LoadingTextSpinner />}
      />
    </Box>
  );
};

export default AssistanceOnlineTransactionData;
