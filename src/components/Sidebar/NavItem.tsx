import React, { ReactNode } from 'react';
import { Box, Button, IconButton, Tooltip, useTheme, styled } from '@mui/material';

const StyledNavButton = styled(Button)(({ theme }) => ({
  justifyContent: 'flex-start',
  minWidth: 0,
  textTransform: 'none',
  padding: theme.spacing(1, 1.5),
  margin: theme.spacing(0.5, 0),
  '& .MuiButton-startIcon': {
    margin: 0,
    marginRight: theme.spacing(1.5),
  },
}));

interface NavItemProps {
  /** Icon to display */
  icon: ReactNode;
  /** Label text */
  label: string;
  /** Click handler */
  onClick: () => void;
  /** When true, shows full button; when false, shows icon only */
  isExpanded?: boolean;
  /** Additional styling */
  sx?: object;
}

export const NavItem: React.FC<NavItemProps> = ({ icon, label, onClick, isExpanded = true, sx }) => {
  const theme = useTheme();

  if (isExpanded) {
    return (
      <StyledNavButton
        startIcon={icon}
        onClick={onClick}
        fullWidth
        sx={{
          color: theme.palette.text.secondary,
          paddingY: theme.spacing(1.5),
          m: 0,
          ...sx,
        }}
      >
        {label}
      </StyledNavButton>
    );
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
      <Tooltip title={label} placement="right">
        <IconButton onClick={onClick} sx={{ color: theme.palette.text.secondary, ...sx }}>
          {icon}
        </IconButton>
      </Tooltip>
    </Box>
  );
};
