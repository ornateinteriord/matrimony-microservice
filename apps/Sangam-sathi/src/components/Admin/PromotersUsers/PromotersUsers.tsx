import React, { useEffect, useState } from "react";
import PaginationDataTable from "../../common/PaginationDataTable";
import {
  Box,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Typography,
  InputAdornment,
  Paper,
} from "@mui/material";
import { FaSearch } from "react-icons/fa";
import {
  customStyles,
  getPromoterTableColumns,
} from "../../../utils/DataTableColumnsProvider";
import { getPromoterUsersList, getPromoterUsersStats } from "../../api/Admin";
import { LoadingTextSpinner } from "../../../utils/common";
import PromoterUsersListDialog from "./PromoterUsersListDialog";

const PromotersUsers = ({ embedded = false }: { embedded?: boolean }) => {
  const [promoterId, setPromoterId] = useState(null);
  const [search, setSearch] = useState("");
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  const { data: PromoterStats = [], isFetching } = getPromoterUsersStats()
  const { data: PromoterUsers = [], refetch : fetchPromoterUsers , isFetching : isDetailsLoading} = getPromoterUsersList(promoterId);

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
  };

  useEffect(() => {
    return ()=>{
      setPromoterId(null)
    }
  }, []);

  useEffect(() => {
  if (promoterId) {
    fetchPromoterUsers();
  }
}, [promoterId, fetchPromoterUsers]);


  const handleDetailsClick = (row) => {
    setPromoterId(row.promoter_id);
    setDetailsDialogOpen(true);
  }

  const filteredRows = PromoterStats.filter((row) => {
    const matchesSearch =
      search === "" ||
      row?.promoter_id.toString().includes(search) ||
      row.promoter_name.toLowerCase().includes(search.toLowerCase());

    return matchesSearch ;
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
            color: "#0B192C",
            textAlign: { xs: "center", sm: "left" },
          }}
        >
          Promoter Users
        </Typography>
      )}

      <Box
        display="flex"
        flexDirection={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        gap={2}
        mb={1}
      >
        <TextField
          size="small"
          label="Search"
          placeholder="Search promoter code or name..."
          variant="outlined"
          value={search}
          onChange={handleSearchChange}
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
        columns={getPromoterTableColumns(handleDetailsClick)}
        data={filteredRows}
        customStyles={customStyles}
        paginationServer={false}
        rowsPerPageOptions={[10, 20, 40, 50]}
        isLoading={isFetching}
        progressComponent={<LoadingTextSpinner />}
        noDataComponent={
          <Typography padding={3} textAlign="center">
            No promoters found
          </Typography>
        }
      />
      <PromoterUsersListDialog 
        open={detailsDialogOpen} 
        onClose={()=>setDetailsDialogOpen(false)} 
        promoterId={promoterId} 
        PromoterUsers={PromoterUsers}
        isFetching={isDetailsLoading}
      />
    </Box>
  );
};

export default PromotersUsers;
