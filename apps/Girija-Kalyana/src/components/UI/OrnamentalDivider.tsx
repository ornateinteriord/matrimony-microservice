import React from 'react';
import { Box, SxProps, Theme } from '@mui/material';

interface OrnamentalDividerProps {
  variant?: 'gold' | 'light' | 'burgundy';
  width?: number | string;
  sx?: SxProps<Theme>;
}

/**
 * Subtle Indian wedding-inspired champagne gold filigree separator.
 * Keeps ornamentation delicate, crisp, and modern.
 */
export const OrnamentalDivider: React.FC<OrnamentalDividerProps> = ({
  variant = 'gold',
  width = 240,
  sx,
}) => {
  const strokeColor =
    variant === 'light'
      ? 'rgba(255, 255, 255, 0.72)'
      : variant === 'burgundy'
      ? '#722F43'
      : '#C49A55';
  const accentColor = variant === 'light' ? '#D6B77B' : '#C49A55';

  return (
    <Box
      aria-hidden="true"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        my: 1,
        ...sx,
      }}
    >
      <svg
        width={width}
        height="28"
        viewBox="0 0 280 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ maxWidth: '100%', height: 'auto', display: 'block' }}
      >
        {/* Left delicate swirl */}
        <path
          d="M14 14C34 14 48 6 66 6C80 6 88 12 88 16C88 20 82 22 77 19C73 17 75 12 81 12C94 12 106 14 124 14"
          stroke={strokeColor}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M42 15C50 21 61 21 68 16"
          stroke={strokeColor}
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Center lotus / kalash petal motif */}
        <path
          d="M140 4C142.5 8.5 144 12 140 16C136 12 137.5 8.5 140 4Z"
          fill={accentColor}
        />
        <path
          d="M132 10C135 12 137 14.5 137 17.5C133.5 17 131.5 14 132 10Z"
          fill={accentColor}
          opacity="0.85"
        />
        <path
          d="M148 10C145 12 143 14.5 143 17.5C146.5 17 148.5 14 148 10Z"
          fill={accentColor}
          opacity="0.85"
        />
        <circle cx="140" cy="20" r="1.8" fill={accentColor} />

        {/* Right delicate swirl (mirrored) */}
        <path
          d="M266 14C246 14 232 6 214 6C200 6 192 12 192 16C192 20 198 22 203 19C207 17 205 12 199 12C186 12 174 14 156 14"
          stroke={strokeColor}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M238 15C230 21 219 21 212 16"
          stroke={strokeColor}
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    </Box>
  );
};

export default OrnamentalDivider;
