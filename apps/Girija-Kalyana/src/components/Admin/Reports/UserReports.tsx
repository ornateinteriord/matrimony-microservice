import React, { useEffect, useState } from "react";
import {
  TextField,
  Button,
  Typography,
  Box,
  InputAdornment,
  Paper,
} from "@mui/material";
import { FaSearch } from "react-icons/fa";
import { getAllUserProfiles } from "../../api/Admin";
import { toast } from "../../../utils/toast";
import {
  customStyles,
  getUserReportsColumns,
} from "../../../utils/DataTableColumnsProvider";
import { LoadingTextSpinner } from "../../../utils/common";
import PaginationDataTable from "../../common/PaginationDataTable";

const UserReports = ({ embedded = false }: { embedded?: boolean }) => {
  const { data, isPending: isLoading, isError, error, mutate: fetchUsers } = getAllUserProfiles();
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const users = data?.content || [];
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 50 });

  useEffect(() => {
    if (isError && error) {
      toast.error((error as any)?.message || "Failed to fetch reports");
    }
  }, [isError, error]);

  useEffect(() => {
    fetchUsers({
      page: paginationModel.page,
      pageSize: paginationModel.pageSize,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      search: search || undefined,
    });
  }, [paginationModel.page, paginationModel.pageSize]);

  const handleApplyDateFilter = () => {
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
    fetchUsers({
      page: 0,
      pageSize: paginationModel.pageSize,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      search: search || undefined,
    });
  };

  const handleResetFilters = () => {
    setSearch("");
    setFromDate("");
    setToDate("");
    setPaginationModel({ page: 0, pageSize: 50 });
    fetchUsers({ page: 0, pageSize: 50 });
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
  };

  const handleFromDateChange = (event) => {
    setFromDate(event.target.value);
  };

  const handleToDateChange = (event) => {
    setToDate(event.target.value);
  };

  const filteredRecords = users.filter((record) => {
    return (
      search === "" ||
      record.registration_date
        ?.toString()
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      record.registration_no
        ?.toString()
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      record.first_name
        ?.toString()
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      record.gender?.toString().toLowerCase().includes(search.toLowerCase()) ||
      record.status?.toString().toLowerCase().includes(search.toLowerCase())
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
          Users Reports
        </Typography>
      )}

      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.75, sm: 2 },
          borderRadius: "14px",
          border: "1px solid #EAE2D6",
          backgroundColor: "#FFFFFF",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: { xs: "stretch", md: "center" },
            justifyContent: "space-between",
            gap: 1.5,
          }}
        >
          <TextField
            size="small"
            label="Search"
            variant="outlined"
            value={search}
            onChange={handleSearchChange}
            sx={{ width: { xs: "100%", md: 280 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <FaSearch />
                </InputAdornment>
              ),
            }}
          />

          <Box
            sx={{
              display: "flex",
              alignItems: { xs: "stretch", sm: "center" },
              gap: 1.25,
              flexDirection: { xs: "column", sm: "row" },
              flexWrap: "wrap",
            }}
          >
            <TextField
              size="small"
              label="From Date"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={fromDate}
              onChange={handleFromDateChange}
            />

            <TextField
              size="small"
              label="To Date"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={toDate}
              onChange={handleToDateChange}
            />

            <Button
              variant="contained"
              onClick={handleApplyDateFilter}
              sx={{
                px: 2.5,
                backgroundColor: "#881337",
                textTransform: "none",
                fontWeight: 700,
                borderRadius: "10px",
                "&:hover": { backgroundColor: "#9F1239" },
              }}
            >
              Apply Filter
            </Button>

            {(fromDate || toDate || search) && (
              <Button
                variant="outlined"
                onClick={handleResetFilters}
                sx={{
                  textTransform: "none",
                  borderColor: "#EAE2D6",
                  color: "#1A1625",
                  borderRadius: "10px",
                }}
              >
                Reset
              </Button>
            )}
          </Box>
        </Box>
      </Paper>

      <PaginationDataTable
        columns={getUserReportsColumns()}
        data={filteredRecords}
        customStyles={customStyles}
        isLoading={isLoading}
        totalRows={data?.totalRecords || 0}
        paginationModel={paginationModel}
        setPaginationModel={setPaginationModel}
        noDataComponent={<Typography padding={3}>No data available</Typography>}
        progressComponent={<LoadingTextSpinner />}
      />
    </Box>
  );
};

export default UserReports;
