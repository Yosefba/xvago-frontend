'use client';

import React from 'react';
import { AppBar, Box, IconButton, Paper, Toolbar, Tooltip, Typography, useMediaQuery, useTheme } from '@mui/material';
import { TbAlignJustified, TbMessageCirclePlus } from 'react-icons/tb';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useAuth } from '../../contexts/authContext';
import { UserMenu } from './UserMenu';
import { AuthButtons } from './AuthButtons';
import { SearchPreviewWidget } from '../SearchWidget/SearchPreviewWidget';

interface TopBarProps {
  /** Title to display in the center */
  title?: string;
  /** Handler for sidebar toggle */
  onMenuToggle: () => void;
  /** Handler for new chat action */
  onNewChat?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ title, onMenuToggle, onNewChat }) => {
  const theme = useTheme();
  const t = useTranslations();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const router = useRouter();
  const { user, loading } = useAuth();

  const handleNewChat = () => {
    if (onNewChat) {
      onNewChat();
    } else {
      router.push('/');
    }
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        boxShadow: 'none',
        zIndex: theme.zIndex.drawer - 1,
        borderRadius: 0,
      }}
    >
      <Toolbar sx={{ position: 'sticky', mx: { xs: 2, md: 0 }, minHeight: 68 }} style={{ padding: 0 }}>
        {/* Left: Logo/Menu toggle */}
        {!isMobile ? (
          <Tooltip title={t('sidebar.openMenu')} placement="right">
            <IconButton
              onClick={onMenuToggle}
              sx={{
                p: 0,
                ':hover': {
                  backgroundColor: 'transparent',
                },
              }}
            >
              <img src="/assets/Xvago-X.svg" alt="Xvago Logo" style={{ width: '50px', height: '50px', display: 'block' }} />
            </IconButton>
          </Tooltip>
        ) : (
          <Tooltip title={t('sidebar.menu')} placement="right">
            <IconButton onClick={onMenuToggle} aria-label="open drawer" edge="start">
              <TbAlignJustified color="black" />
            </IconButton>
          </Tooltip>
        )}

        {/* Desktop: Menu & New chat controls */}
        {!isMobile && (
          <Paper
            sx={{
              display: 'flex',
              alignItems: 'center',
              boxShadow: '0 4px 12px rgba(0, 0, 0, .04)',
              borderRadius: 6,
              border: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Tooltip title={t('sidebar.menu')} placement="right">
              <IconButton onClick={onMenuToggle}>
                <TbAlignJustified color="black" size={20} />
              </IconButton>
            </Tooltip>
            <Tooltip title={t('sidebar.newChat')} placement="right">
              <IconButton onClick={handleNewChat}>
                <TbMessageCirclePlus color="black" size={20} />
              </IconButton>
            </Tooltip>
          </Paper>
        )}

        {/* Center: Title or Search Widget */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flex: '1 1 auto',
            minWidth: 0,
            textAlign: 'center',
          }}
        >
          {title ? (
            <Typography
              variant="h6"
              noWrap
              sx={{
                fontWeight: 500,
                color: theme.palette.text.primary,
                fontSize: '1rem',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {title}
            </Typography>
          ) : (
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                paddingY: 1,
                '& .MuiContainer-root': {
                  padding: 0,
                  maxWidth: '800px',
                },
              }}
            >
              <SearchPreviewWidget size={isMobile ? 'mobile-compact' : 'medium'} />
            </Box>
          )}
        </Box>

        {/* Mobile: New chat button */}
        {isMobile && (
          <Tooltip title={t('sidebar.newChat')} placement="right" sx={{ marginLeft: 'auto' }}>
            <IconButton onClick={handleNewChat}>
              <TbMessageCirclePlus color="black" />
            </IconButton>
          </Tooltip>
        )}

        {/* Desktop: Authentication section */}
        {!isMobile && (
          <>
            {loading ? (
              <Box sx={{ marginLeft: 'auto' }}>
                <Typography variant="caption">{t('sidebar.loading')}</Typography>
              </Box>
            ) : user ? (
              <UserMenu isExpanded={false} size="medium" sx={{ marginLeft: 'auto', mr: 1 }} />
            ) : (
              <AuthButtons variant="topbar" />
            )}
          </>
        )}
      </Toolbar>
    </AppBar>
  );
};
