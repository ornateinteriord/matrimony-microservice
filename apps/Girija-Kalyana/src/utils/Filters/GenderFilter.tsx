import React from 'react';
import { FormControl, MenuItem, Select } from '@mui/material';

const GenderFilter = ({ selectedStatus, handleStatusChange }) => {
  return (
    <FormControl
      size="small"
      sx={{
        width: { xs: '100%', sm: '180px' },
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        boxShadow: '0 2px 6px rgba(128, 0, 0, 0.06)',
      }}
    >
      <Select
        value={selectedStatus}
        onChange={(e) => handleStatusChange(e.target.value)}
        sx={{
          height: '40px',
          width: '100%',
          borderRadius: '8px',
          fontWeight: 600,
          fontSize: '0.88rem',
          color: '#1E1B18',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(128, 0, 0, 0.2)',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(128, 0, 0, 0.45)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#800000',
          },
          '& .MuiSelect-icon': {
            color: '#800000',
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
