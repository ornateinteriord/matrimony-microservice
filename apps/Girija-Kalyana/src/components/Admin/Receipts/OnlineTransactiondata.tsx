import { useEffect, useState } from "react";
import { Box, TextField, Typography, InputAdornment } from "@mui/material";
import { FaSearch } from "react-icons/fa";
import PaginationDataTable from "../../common/PaginationDataTable";
import {
  customStyles,
  getOnlineTransactionColumns,
} from "../../../utils/DataTableColumnsProvider";
import { useOnlineTransactions } from "../../api/Admin";
import { toast } from "../../../utils/toast";
import { LoadingTextSpinner } from "../../../utils/common";
import UpdateOnlineTransactionDialog from "./UpdateOnlineTransactionDialog";

const OnlineTransactionData = ({ embedded = false }: { embedded?: boolean }) => {
  const [search, setSearch] = useState("");
  const [selectedTxn, setSelectedTxn] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const {
    data: records = [],
    isLoading,
    isError,
    error,
  } = useOnlineTransactions();

  useEffect(() => {
    if (isError) {
      toast.error(error.message);
    }
  }, [isError, error]);

  const handleSearch = (event) => {
    setSearch(event.target.value);
  };

  const handleOpenUpdate = (row) => {
    setSelectedTxn(row);
    setDialogOpen(true);
  };

  const handleCloseUpdate = () => {
    setSelectedTxn(null);
    setDialogOpen(false);
  };

  const filteredRows = records.filter((data) => {
    return (
      search === "" ||
      (data.registration_no &&
        data.registration_no.toLowerCase().includes(search.toLowerCase())) ||
      (data.usertype &&
        data.usertype.toLowerCase().includes(search.toLowerCase()))
    );
  });

  return (
    <Box sx={{ p: embedded ? 0 : { xs: 1.5, sm: 2.5 } }}>
      {!embedded && (
        <Typography
          variant="h4"
          gutterBottom
          fontWeight={700}
          sx={{
            fontFamily: "'Outfit', sans-serif",
            color: "#881337",
            textAlign: { xs: "center", sm: "left" },
            mb: 2,
          }}
        >
          Online Transactions
        </Typography>
      )}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={1}
      >
        <TextField
          size="small"
          label="Search"
          placeholder="Search registration no or plan"
          variant="outlined"
          onChange={handleSearch}
          value={search}
          sx={{ width: { xs: "100%", sm: 320 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start" style={{ marginRight: "8px" }}>
                <FaSearch />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <PaginationDataTable
        columns={getOnlineTransactionColumns(handleOpenUpdate)}
        data={filteredRows}
        paginationServer={false}
        rowsPerPageOptions={[6, 10, 15, 20]}
        noDataComponent={
          <Typography padding={3} textAlign="center">
            No records found
          </Typography>
        }
        customStyles={customStyles}
        isLoading={isLoading}
        progressComponent={<LoadingTextSpinner />}
      />

      <UpdateOnlineTransactionDialog
        open={dialogOpen}
        handleClose={handleCloseUpdate}
        transaction={selectedTxn}
      />
    </Box>
  );
};

export default OnlineTransactionData;
