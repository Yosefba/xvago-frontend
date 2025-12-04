'use client';

import React from 'react';
import { Box, IconButton, Tooltip, Typography, useTheme, styled } from '@mui/material';
import { LuPanelRightOpen } from 'react-icons/lu';
import { CalendarDays, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useAuth } from '../../contexts/authContext';
import { ChatList } from '../ChatView/ChatList';
import { NavItem } from './NavItem';
import { UserMenu } from './UserMenu';
import { AuthButtons } from './AuthButtons';

const DrawerHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
  justifyContent: 'space-between',
  minHeight: 64,
}));

interface DrawerContentProps {
  isExpanded: boolean;
  toggleSidebar: () => void;
  onItemClick?: () => void;
  onChatSelect?: () => void;
}

export const DrawerContent: React.FC<DrawerContentProps> = ({ isExpanded, toggleSidebar, onItemClick, onChatSelect }) => {
  const theme = useTheme();
  const t = useTranslations();
  const { user, loading } = useAuth();
  const router = useRouter();

  const handleNavigation = (path: string) => {
    router.push(path);
    onItemClick?.();
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <DrawerHeader>
        <img src="/assets/Xvago.png" alt="Xvago Logo" style={{ width: '100px' }} />
        <Tooltip title={t('sidebar.collapseMenu')} placement="right">
          <IconButton onClick={toggleSidebar}>
            <LuPanelRightOpen color={theme.palette.text.secondary} size={22} />
          </IconButton>
        </Tooltip>
      </DrawerHeader>

      {/* Navigation Items - Only show when logged in */}
      {user && (
        <Box sx={{ paddingX: theme.spacing(1) }}>
          <NavItem
            icon={<CalendarDays size={20} />}
            label={t('sidebar.myBookings')}
            onClick={() => handleNavigation('/my-bookings')}
            isExpanded={isExpanded}
            sx={{
              color: 'text.primary',
              '&:hover': {
                bgcolor: 'action.hover',
              },
            }}
          />
          <NavItem
            icon={<Heart size={20} />}
            label={t('sidebar.myFavorites')}
            onClick={() => handleNavigation('/my-favorites')}
            isExpanded={isExpanded}
            sx={{
              color: 'text.primary',
              '&:hover': {
                bgcolor: 'action.hover',
              },
            }}
          />
        </Box>
      )}

      {/* Chat List */}
      <ChatList isExpanded={isExpanded} onChatSelect={onChatSelect} />

      {/* Authentication Section */}
      <Box sx={{ padding: theme.spacing(1) }}>
        {loading ? (
          <Typography variant="caption" sx={{ px: 1 }}>
            {t('sidebar.loading')}
          </Typography>
        ) : user ? (
          <UserMenu isExpanded={isExpanded} />
        ) : (
          <AuthButtons isExpanded={isExpanded} variant="sidebar" onAuthClick={onItemClick} />
        )}
      </Box>
    </Box>
  );
};
