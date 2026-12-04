import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  InputAdornment,
  Paper,
  TextField,
} from "@mui/material";
import { FaSearch } from "react-icons/fa";
import { getAllAssistancePending } from "../../api/Admin";
import { toast } from "../../../utils/toast";
import PaginationDataTable from "../../common/PaginationDataTable";
import {
  customStyles,
  getAssistancePendingColumns,
} from "../../../utils/DataTableColumnsProvider";
import { LoadingTextSpinner } from "../../../utils/common";

const PendingData = ({ embedded = false }: { embedded?: boolean }) => {
  const [paginationModel, setPaginationModel] = useState({ 
    page: 0, 
    pageSize: 50 
  });
  const { 
    data, 
    isPending: isLoading, 
    isError, 
    error, 
    mutate: fetchUsers 
  } = getAllAssistancePending();
  const users = data?.content || [];
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchUsers({ 
      page: paginationModel.page, 
      pageSize: paginationModel.pageSize 
    });
  }, [paginationModel.page, paginationModel.pageSize, fetchUsers]);

  useEffect(() => {
    if (isError) {
      toast.error(error.message);
    }
  }, [isError, error]);

  const handleSearch = (event) => {
    setSearch(event.target.value);
  };

  const filteredRows = users.filter((data) => {
    const isAdmin = data?.user_role?.toLowerCase() === "admin";
   
    return (
      !isAdmin &&
      (search === "" ||
        data.registration_no
          ?.toString()
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        data.first_name?.toLowerCase().includes(search.toLowerCase()) ||
        data.username
          ?.toString()
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        data.mobile_no
          ?.toString()
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        data.caste?.toString().toLowerCase().includes(search.toLowerCase()) ||
        data.type_of_user
          ?.toString()
          .toLowerCase()
          .includes(search.toLowerCase()))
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
            color: "#0B192C",
            textAlign: { xs: "center", sm: "left" },
            mb: 2,
          }}
        >
          Pending Assistance
        </Typography>
      )}

      <Box display="flex" alignItems="center" gap={2}>
        <TextField
          size="small"
          label="Search"
          placeholder="Search user"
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

      <PaginationDataTable
        columns={getAssistancePendingColumns()}
        data={filteredRows}
        customStyles={customStyles}
        isLoading={isLoading}
        totalRows={data?.totalRecords || 0}
        paginationModel={paginationModel}
        setPaginationModel={setPaginationModel}
        rowsPerPageOptions={[6, 10, 15, 20, 50, 1000]}
        noDataComponent={<Typography padding={3}>No data available</Typography>}
        progressComponent={<LoadingTextSpinner />}
        persistTableHead
        highlightOnHover
      />
    </Box>
  );
};

export default PendingData;