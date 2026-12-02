import { FormControl, MenuItem, Select } from '@mui/material';

const GenderFilter = ({ selectedStatus, handleStatusChange }) => {
  return (
    <FormControl
      size="small"
      sx={{
        width: { xs: '100%', sm: '185px' },
        backgroundColor: '#FFFDF7',
        borderRadius: '6px',
      }}
    >
      <Select
        value={selectedStatus}
        onChange={(e) => handleStatusChange(e.target.value)}
        sx={{
          height: '40px',
          width: '100%',
          borderRadius: '6px',
          fontWeight: 600,
          fontSize: '0.88rem',
          color: '#2D1810',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(197, 160, 89, 0.65)',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#78350F',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#78350F',
          },
          '& .MuiSelect-icon': {
            color: '#78350F',
          },
          '& .MuiSelect-select': {
            display: 'flex',
            alignItems: 'center',
            py: 1,
            px: 1.5,
          },
        }}
      >
        <MenuItem value="all" sx={{ fontWeight: 600, fontSize: '0.88rem' }}>
          All Profiles
        </MenuItem>
        <MenuItem value="BrideGroom" sx={{ fontWeight: 600, fontSize: '0.88rem' }}>
          Groom Profiles
        </MenuItem>
        <MenuItem value="Bride" sx={{ fontWeight: 600, fontSize: '0.88rem' }}>
          Bride Profiles
        </MenuItem>
      </Select>
    </FormControl>
  );
};

export default GenderFilter;
