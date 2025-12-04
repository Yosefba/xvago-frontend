'use client';

import React, { useState } from 'react';
import { Avatar, Box, IconButton, Menu, MenuItem, Tooltip, Typography, useTheme } from '@mui/material';
import { Logout, MoreHoriz, Settings } from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { useAuth } from '../../contexts/authContext';
import { UserSettingsDialog } from '../Profile/UserSettingsDialog';

interface UserMenuProps {
  /** When true, shows full layout with name; when false, shows just avatar */
  isExpanded?: boolean;
  /** Size variant for different contexts */
  size?: 'small' | 'medium';
  /** Additional styling */
  sx?: object;
}

export const UserMenu: React.FC<UserMenuProps> = ({ isExpanded = true, size = 'small', sx }) => {
  const theme = useTheme();
  const t = useTranslations();
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const open = Boolean(anchorEl);

  if (!user) return null;

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleOpenSettings = () => {
    setSettingsDialogOpen(true);
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    setAnchorEl(null);
  };

  // Size configurations
  const avatarSize = isExpanded ? 30 : size === 'medium' ? 32 : 24;
  const avatarFontSize = isExpanded ? '1rem' : size === 'medium' ? '0.9rem' : '0.75rem';

  const avatar = (
    <Avatar
      alt={user.firstName || 'User'}
      sx={{
        width: avatarSize,
        height: avatarSize,
        bgcolor: theme.palette.primary.main,
        fontSize: avatarFontSize,
        fontWeight: 600,
      }}
    >
      {(user.firstName || user.email || 'U').charAt(0).toUpperCase()}
    </Avatar>
  );

  return (
    <>
      {isExpanded ? (
        // Expanded view: Full layout with avatar, name, and menu icon
        <Box
          display="flex"
          alignItems="center"
          gap={1.5}
          sx={{
            cursor: 'pointer',
            '&:hover': { backgroundColor: theme.palette.action.hover },
            borderRadius: 4,
            padding: theme.spacing(1),
            ...sx,
          }}
          onClick={handleMenuOpen}
        >
          {avatar}
          <Typography variant="body2" color="text.primary" sx={{ flex: 1 }}>
            {user.firstName || user.email}
          </Typography>
          <MoreHoriz fontSize="small" sx={{ color: theme.palette.text.secondary }} />
        </Box>
      ) : (
        // Collapsed view: Just icon button
        <Tooltip title={t('sidebar.account')} placement="right">
          <IconButton onClick={handleMenuOpen} sx={{ alignSelf: 'center', color: theme.palette.text.secondary, ...sx }}>
            {avatar}
          </IconButton>
        </Tooltip>
      )}

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        slotProps={{
          paper: {
            sx: {
              width: isExpanded ? anchorEl?.offsetWidth || 228 : 200,
              mt: 0.5,
            },
          },
        }}
      >
        <MenuItem onClick={handleOpenSettings}>
          <Settings fontSize="small" sx={{ mr: 1 }} />
          {t('auth.settings')}
        </MenuItem>
        <MenuItem onClick={handleLogout}>
          <Logout fontSize="small" sx={{ mr: 1 }} />
          {t('auth.logout')}
        </MenuItem>
      </Menu>

      <UserSettingsDialog
        open={settingsDialogOpen}
        onClose={() => setSettingsDialogOpen(false)}
      />
    </>
  );
};
