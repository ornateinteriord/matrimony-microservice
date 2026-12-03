import { FormControl, MenuItem, Select } from "@mui/material";
import { SANGAM_TOKENS } from "../../theme/theme";

const GenderFilter = ({
  selectedStatus,
  handleStatusChange,
}: {
  selectedStatus: string;
  handleStatusChange: (val: string) => void;
}) => {
  return (
    <FormControl sx={{ width: { xs: "100%", sm: 180 } }}>
      <Select
        value={selectedStatus}
        onChange={(e) => handleStatusChange(e.target.value)}
        inputProps={{ "aria-label": "Filter by gender" }}
        sx={{
          height: 46,
          width: "100%",
          borderRadius: "12px",
          backgroundColor: SANGAM_TOKENS.card,
          "& .MuiSelect-select": {
            display: "flex",
            alignItems: "center",
            fontWeight: 600,
          },
        }}
      >
        <MenuItem value="all">All Profiles</MenuItem>
        <MenuItem value="BrideGroom">Grooms</MenuItem>
        <MenuItem value="Bride">Brides</MenuItem>
      </Select>
    </FormControl>
  );
};

export default GenderFilter;
