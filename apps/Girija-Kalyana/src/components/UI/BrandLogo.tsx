import React from 'react';
import { Box, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import logoImg from '../../assets/logo.png';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  compact?: boolean;
  to?: string;
}

/**
 * Preserves the recognizable Girija Kalyana emblem with Royal Burgundy typography.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  compact = false,
  to = '/',
}) => {
  const titleColor = variant === 'light' ? '#FFFFFF' : '#722F43';
  const subtitleColor = variant === 'light' ? '#D6B77B' : '#C49A55';

  return (
    <Box
      component={Link}
      to={to}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: compact ? 1 : 1.35,
        textDecoration: 'none',
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          width: compact ? 36 : 42,
          height: compact ? 36 : 42,
          borderRadius: '10px',
          backgroundColor: variant === 'light' ? 'rgba(255,255,255,0.95)' : '#FAF6F0',
          border: '1.5px solid #C49A55',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(114, 47, 67, 0.12)',
          flexShrink: 0,
        }}
      >
        <Box
          component="img"
          src={logoImg}
          alt="Girija Kalyana Logo"
          sx={{
            width: '82%',
            height: '82%',
            objectFit: 'contain',
          }}
        />
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
        <Typography
          component="span"
          sx={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontWeight: 700,
            fontSize: compact ? '1.12rem' : { xs: '1.2rem', sm: '1.38rem' },
            color: titleColor,
            letterSpacing: '0.02em',
            lineHeight: 1.1,
            whiteSpace: 'nowrap',
          }}
        >
          Girija Kalyana
        </Typography>
        {!compact && (
          <Typography
            component="span"
            sx={{
              fontFamily: "'Inter', sans-serif",
              fontSize: '0.62rem',
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: subtitleColor,
              mt: 0.25,
              display: { xs: 'none', sm: 'block' },
            }}
          >
            Sacred Matrimony
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default BrandLogo;
