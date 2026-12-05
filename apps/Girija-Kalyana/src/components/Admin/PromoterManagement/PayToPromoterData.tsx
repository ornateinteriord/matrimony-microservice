import  { useEffect, useState } from "react";
import {
  Box,
  TextField,
  Typography,
  InputAdornment,
} from "@mui/material";
import { FaSearch } from "react-icons/fa";
import PaginationDataTable from "../../common/PaginationDataTable";
import { toast } from "../../../utils/toast";
import { usePromotersTransactions } from "../../api/Admin";
import { customStyles, getPromotersTransactionsColumns } from "../../../utils/DataTableColumnsProvider";
import { LoadingTextSpinner } from "../../../utils/common";


const PayToPromoterData = ({ embedded = false }: { embedded?: boolean }) => {
  const { data = [], isLoading, isError, error } = usePromotersTransactions(); 
  const [search, setSearch] = useState("");


  useEffect(() => {
    if (isError) {
      toast.error(error?.message);
    }
  }, [isError, error]);

 const filteredData = data.filter((item) =>
  [
    item.promocode,
    item.transaction_no,
    item.transaction_date,
    item.amount,
    item.mode_of_payment,
  ]
    .map(field => field?.toString().toLowerCase())
    .some(field => field.includes(search.toLowerCase()))
);


  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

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
          Pay to Promoters
        </Typography>
      )}

      <TextField
        size="small"
        placeholder="Search user"
        label="Search"
        variant="outlined"
        value={search}
        onChange={handleSearch}
        sx={{ width: { xs: "100%", sm: 320 }, mb: 1 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <FaSearch />
            </InputAdornment>
          ),
        }}
      />

      <PaginationDataTable
        columns={getPromotersTransactionsColumns()}
        data={filteredData}
        paginationServer={false}
        rowsPerPageOptions={[6, 10, 15, 20]}
        customStyles={customStyles}
        isLoading={isLoading}
        progressComponent={<LoadingTextSpinner />}
        noDataComponent={
          <Typography padding={3} textAlign="center">
            No records found
          </Typography>
        }
      />
    </Box>
  );
};

export default PayToPromoterData;
