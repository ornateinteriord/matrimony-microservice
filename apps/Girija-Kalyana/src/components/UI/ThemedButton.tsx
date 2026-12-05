import React from 'react';
import Button from '@mui/material/Button';

const ThemedButton = ({
  title,
  onClick,
  sx,
  style,
  ...rest
}: any) => {
  return (
    <Button
      onClick={onClick}
      sx={{
        color: '#FFFFFF',
        backgroundColor: '#722F43',
        '&:hover': {
          backgroundColor: '#542030',
          boxShadow: '0 6px 18px rgba(114, 47, 67, 0.24)',
        },
        borderRadius: '9999px',
        textTransform: 'none',
        fontWeight: 600,
        minHeight: 44,
        px: 3,
        ...sx,
      }}
      style={style}
      {...rest}
    >
      {title}
    </Button>
  );
};

export default ThemedButton;
