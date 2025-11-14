import React, { useState } from 'react';
import {
  AppBar,
  Avatar,
  Backdrop,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Toolbar,
  Tooltip,
  Typography,
  styled,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { Login, Logout, MoreHoriz, CalendarMonth, Favorite } from '@mui/icons-material';
import { LuPanelRightOpen } from 'react-icons/lu';
import { TbAlignJustified, TbMessageCirclePlus } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/authContext';
import { useChat } from '../../context/ChatContext';
import { ChatList } from '../ChatView/ChatList';
import { CalendarDays, Heart } from 'lucide-react';
import { HotelSearchBox } from '../HotelSearchBox/HotelSearchBox';

const DrawerHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 1),
  // necessary for content to be below app bar
  ...theme.mixins.toolbar,
  justifyContent: 'space-between',
  minHeight: 64,
}));

const NavButton = styled(Button)(({ theme }) => ({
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

interface DrawerProps {
  isExpanded: boolean;
  toggleSidebar: () => void;
  onItemClick?: () => void;
  onChatSelect?: () => void;
}

const DrawerContent: React.FC<DrawerProps> = ({ isExpanded, toggleSidebar, onItemClick, onChatSelect }) => {
  const theme = useTheme();
  const { user, loading, logout, openAuthModal } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleLoginClick = () => {
    openAuthModal();
    onItemClick?.();
  };

  const handleLogoutClick = () => {
    logout();
    setAnchorEl(null);
    onItemClick?.();
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMyBookingsClick = () => {
    navigate('/my-bookings');
    onItemClick?.();
  };

  const handleMyFavoritesClick = () => {
    navigate('/my-favorites');
    onItemClick?.();
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: theme.palette.background.default }}>
      <DrawerHeader>
        <img src="/assets/Xvago.png" alt="Xvago Logo" style={{ width: '120px' }} />
        <Tooltip title="Collapse menu" placement="right">
          <IconButton onClick={toggleSidebar}>
            <LuPanelRightOpen color={theme.palette.text.secondary} size={22} />
          </IconButton>
        </Tooltip>
      </DrawerHeader>
      {/* My Bookings Section - Only show when logged in */}
      {user && (
        <Box sx={{ paddingX: theme.spacing(1) }}>
          {isExpanded ? (
            <NavButton
              startIcon={<CalendarDays size={20} />}
              onClick={handleMyBookingsClick}
              fullWidth
              sx={{ color: theme.palette.text.secondary, paddingY: theme.spacing(1.5), m: 0 }}
            >
              My Bookings
            </NavButton>
          ) : (
            <Tooltip title="My Bookings" placement="right">
              <IconButton onClick={handleMyBookingsClick} sx={{ alignSelf: 'center', color: theme.palette.text.secondary }}>
                <CalendarMonth />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      )}

      {/* My Favorites Section - Only show when logged in */}
      {user && (
        <Box sx={{ paddingX: theme.spacing(1) }}>
          {isExpanded ? (
            <NavButton
              startIcon={<Heart size={20} />}
              onClick={handleMyFavoritesClick}
              fullWidth
              sx={{ color: theme.palette.text.secondary, paddingY: theme.spacing(1.5), m: 0 }}
            >
              My Favorites
            </NavButton>
          ) : (
            <Tooltip title="My Favorites" placement="right">
              <IconButton onClick={handleMyFavoritesClick} sx={{ alignSelf: 'center', color: theme.palette.text.secondary }}>
                <Favorite />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      )}

      <ChatList isExpanded={isExpanded} onChatSelect={onChatSelect} />

      {/* Authentication Section */}
      <Box sx={{ padding: theme.spacing(1) }}>
        {loading ? (
          <Typography>Loading...</Typography>
        ) : user ? (
          // ✅ User is logged in
          <>
            {isExpanded ? (
              <Box
                display="flex"
                alignItems="center"
                gap={1.5}
                sx={{
                  cursor: 'pointer',
                  '&:hover': { backgroundColor: theme.palette.action.hover },
                  borderRadius: 4,
                  padding: theme.spacing(1),
                }}
                onClick={handleMenuOpen}
              >
                <Avatar
                  alt={user.firstName || 'User'}
                  sx={{
                    width: 30,
                    height: 30,
                    bgcolor: theme.palette.primary.main,
                    fontSize: '1rem',
                    fontWeight: 600,
                  }}
                >
                  {(user.firstName || user.email || 'U').charAt(0).toUpperCase()}
                </Avatar>
                <Typography variant="body2" color="text.primary" sx={{ flex: 1 }}>
                  {user.firstName || user.email}
                </Typography>
                <MoreHoriz fontSize="small" sx={{ color: theme.palette.text.secondary }} />
              </Box>
            ) : (
              <Tooltip title="Account" placement="right">
                <IconButton onClick={handleMenuOpen} sx={{ alignSelf: 'center', color: theme.palette.text.secondary }}>
                  <Avatar
                    alt={user.firstName || 'User'}
                    sx={{
                      width: 24,
                      height: 24,
                      bgcolor: theme.palette.primary.main,
                      fontSize: '0.75rem',
                      fontWeight: 600,
                    }}
                  >
                    {(user.firstName || user.email || 'U').charAt(0).toUpperCase()}
                  </Avatar>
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
                    width: anchorEl?.offsetWidth || 228,
                    mt: 0.5,
                  },
                },
              }}
            >
              <MenuItem onClick={handleLogoutClick}>
                <Logout fontSize="small" sx={{ mr: 1 }} />
                Logout
              </MenuItem>
            </Menu>
          </>
        ) : (
          // ❌ Not logged in
          <>
            {isExpanded ? (
              <NavButton startIcon={<Login />} onClick={handleLoginClick} fullWidth>
                Login / Sign Up
              </NavButton>
            ) : (
              <Box display="flex" flexDirection="column" gap={1}>
                <Tooltip title="Login / Sign Up" placement="right">
                  <IconButton onClick={handleLoginClick} sx={{ alignSelf: 'center', color: theme.palette.text.secondary }}>
                    <Login />
                  </IconButton>
                </Tooltip>
              </Box>
            )}
          </>
        )}
      </Box>
    </Box>
  );
};

export default DrawerContent;

export const ResponsiveSidebar: React.FC<{
  isExpanded: boolean;
  setIsExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  pageTitle?: string;
}> = ({ isExpanded, setIsExpanded, pageTitle }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();

  // Make chat context optional - only use it if available
  let selectedChat = null;
  try {
    const chatContext = useChat();
    selectedChat = chatContext.selectedChat;
  } catch (e) {
    // No ChatProvider, that's ok
  }

  const { user, loading, logout, openAuthModal } = useAuth();
  const [topbarAnchorEl, setTopbarAnchorEl] = useState<null | HTMLElement>(null);
  const topbarMenuOpen = Boolean(topbarAnchorEl);

  const toggleSidebar = () => setIsExpanded(prev => !prev);

  const handleTopbarMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setTopbarAnchorEl(event.currentTarget);
  };

  const handleTopbarMenuClose = () => {
    setTopbarAnchorEl(null);
  };

  const handleTopbarLogout = () => {
    logout();
    setTopbarAnchorEl(null);
  };

  const handleTopbarLogin = () => {
    openAuthModal();
    setTopbarAnchorEl(null);
  };

  const handleTopbarSignup = () => {
    openAuthModal();
    setTopbarAnchorEl(null);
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
      <Toolbar sx={{ position: 'sticky', mx: { xs: 2, md: 0 } }} style={{ padding: 0 }}>
        {/* Menu toggle */}
        {!isMobile ? (
          <Tooltip title="Open menu" placement="right">
            <IconButton
              onClick={toggleSidebar}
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
          <Tooltip title={isExpanded ? 'Collapse menu' : 'Open menu'} placement="right">
            <IconButton onClick={toggleSidebar} aria-label="open drawer" edge="start">
              <TbAlignJustified color="black" />
            </IconButton>
          </Tooltip>
        )}

        {/* Desktop controls */}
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
            <Tooltip title={isExpanded ? 'Collapse menu' : 'Open menu'} placement="right">
              <IconButton onClick={toggleSidebar}>
                <TbAlignJustified color="black" size={20} />
              </IconButton>
            </Tooltip>
            <Tooltip title="New chat" placement="right">
              <IconButton onClick={() => navigate('/')}>
                <TbMessageCirclePlus color="black" size={20} />
              </IconButton>
            </Tooltip>
          </Paper>
        )}

        {/* Centered title */}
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
            {pageTitle || selectedChat?.title}
          </Typography>
        </Box>

        {/* Mobile new‑chat button */}
        {isMobile && (
          <Tooltip title="New chat" placement="right" sx={{ marginLeft: 'auto' }}>
            <IconButton onClick={() => navigate('/')}>
              <TbMessageCirclePlus color="black" />
            </IconButton>
          </Tooltip>
        )}

        {/* Desktop authentication menu (top-right corner) */}
        {!isMobile && (
          <>
            {loading ? (
              <Box sx={{ marginLeft: 'auto' }}>
                <Typography variant="caption">Loading...</Typography>
              </Box>
            ) : user ? (
              <>
                <Tooltip title="Account" placement="left" sx={{ marginLeft: 'auto', mr: 1 }}>
                  <IconButton onClick={handleTopbarMenuOpen}>
                    <Avatar
                      alt={user.firstName || 'User'}
                      sx={{
                        width: 32,
                        height: 32,
                        bgcolor: theme.palette.primary.main,
                        fontSize: '0.9rem',
                        fontWeight: 600,
                      }}
                    >
                      {(user.firstName || user.email || 'U').charAt(0).toUpperCase()}
                    </Avatar>
                  </IconButton>
                </Tooltip>
                <Menu anchorEl={topbarAnchorEl} open={topbarMenuOpen} onClose={handleTopbarMenuClose}>
                  <MenuItem onClick={handleTopbarLogout}>
                    <Logout fontSize="small" sx={{ mr: 1 }} />
                    Logout
                  </MenuItem>
                </Menu>
              </>
            ) : (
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
                  onClick={handleTopbarLogin}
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
                  Login
                </Button>
                <Button
                  variant="text"
                  onClick={handleTopbarSignup}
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
                  Sign Up for free
                </Button>
              </Paper>
            )}
          </>
        )}
      </Toolbar>

      {/* Mobile overlay when drawer open */}
      {isMobile && isExpanded && (
        <Backdrop
          open
          transitionDuration={200}
          sx={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: theme.zIndex.drawer - 1 }}
          onClick={() => setIsExpanded(false)}
        />
      )}

      {/* Drawer – persistent on desktop, temporary on mobile */}
      <Drawer
        variant={isMobile ? 'temporary' : 'persistent'}
        open={isExpanded}
        onClose={() => setIsExpanded(false)}
        transitionDuration={isMobile ? 200 : 300}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            border: 'none',
            transition: theme.transitions.create('width', {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
            width: 260,
            borderRadius: 0,
          },
          ...(isMobile && {
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': {
              width: 240,
              borderRadius: 0,
            },
          }),
        }}
      >
        <DrawerContent
          isExpanded={isMobile ? true : isExpanded}
          toggleSidebar={toggleSidebar}
          onChatSelect={isMobile ? () => setIsExpanded(false) : undefined}
          onItemClick={isMobile ? () => setIsExpanded(false) : undefined}
        />
      </Drawer>
    </AppBar>
  );
};
