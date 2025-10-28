import React from 'react';
import { Box, SxProps, Theme } from '@mui/material';
import HotelIcon from '@mui/icons-material/Hotel';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

type BedQuestionIconSize = 'small' | 'default' | 'large';

interface BedQuestionIconProps {
  size?: BedQuestionIconSize;
  sx?: SxProps<Theme>;
}

interface SizeConfig {
  bed: number;
  badge: number;
  offset: {
    top: number;
    right: number;
  };
}

const BedQuestionIcon: React.FC<BedQuestionIconProps> = ({ size = 'default', sx }) => {
  const sizeConfig: Record<BedQuestionIconSize, SizeConfig> = {
    small: { bed: 20, badge: 12, offset: { top: -2, right: -2 } },
    default: { bed: 32, badge: 16, offset: { top: -4, right: -4 } },
    large: { bed: 48, badge: 24, offset: { top: -6, right: -6 } },
  };

  const config = sizeConfig[size];

  return (
    <Box sx={{ position: 'relative', display: 'inline-block', ...sx }}>
      <HotelIcon sx={{ fontSize: config.bed, color: 'text.primary' }} />
      <HelpOutlineIcon
        sx={{
          fontSize: config.badge,
          color: 'primary.main',
          position: 'absolute',
          top: config.offset.top,
          right: config.offset.right,
          bgcolor: 'white',
          borderRadius: '50%',
        }}
      />
    </Box>
  );
};

export default BedQuestionIcon;
