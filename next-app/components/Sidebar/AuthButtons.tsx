'use client';

import React from 'react';
import { Button, IconButton, Tooltip, Paper, useTheme } from '@mui/material';
import { Login } from '@mui/icons-material';
import { useTranslations } from 'next-intl';
import { useAuth } from '../../contexts/authContext';

interface AuthButtonsProps {
  /** When true, shows full buttons; when false, shows icon only */
  isExpanded?: boolean;
  /** Variant: 'sidebar' for sidebar layout, 'topbar' for topbar layout */
  variant?: 'sidebar' | 'topbar';
  /** Callback after auth action */
  onAuthClick?: () => void;
}

export const AuthButtons: React.FC<AuthButtonsProps> = ({ isExpanded = true, variant = 'sidebar', onAuthClick }) => {
  const theme = useTheme();
  const t = useTranslations();
  const { openAuthModal } = useAuth();

  const handleAuthClick = () => {
    openAuthModal();
    onAuthClick?.();
  };

  // Sidebar variant
  if (variant === 'sidebar') {
    if (isExpanded) {
      return (
        <Button
          startIcon={<Login />}
          onClick={handleAuthClick}
          fullWidth
          sx={{
            justifyContent: 'flex-start',
            textTransform: 'none',
            padding: theme.spacing(1, 1.5),
            margin: theme.spacing(0.5, 0),
          }}
        >
          {t('auth.loginSignup')}
        </Button>
      );
    }

    return (
      <Tooltip title={t('auth.loginSignup')} placement="right">
        <IconButton onClick={handleAuthClick} sx={{ alignSelf: 'center', color: theme.palette.text.secondary }}>
          <Login />
        </IconButton>
      </Tooltip>
    );
  }

  // Topbar variant (desktop)
  return (
    <Paper
      sx={{
        display: 'flex',
        marginLeft: 'auto',
        boxShadow: '0 4px 12px rgba(0, 0, 0, .04)',
        borderRadius: 4,
        border: `1px solid ${theme.palette.divider}`,
        p: 0.5,
        mr: 2,
      }}
    >
      <Button
        variant="text"
        onClick={handleAuthClick}
        sx={{
          textTransform: 'none',
          color: 'black',
          fontSize: '0.875rem',
          fontWeight: 500,
          px: 2,
          py: 0.5,
          minWidth: 'auto',
          '&:hover': {
            backgroundColor: theme.palette.action.hover,
          },
        }}
      >
        {t('auth.login')}
      </Button>
      <Button
        variant="text"
        onClick={handleAuthClick}
        sx={{
          textTransform: 'none',
          color: 'black',
          fontSize: '0.875rem',
          fontWeight: 500,
          px: 2,
          py: 0.5,
          minWidth: 'auto',
          '&:hover': {
            backgroundColor: theme.palette.action.hover,
          },
        }}
      >
        {t('auth.signUpFree')}
      </Button>
    </Paper>
  );
};
