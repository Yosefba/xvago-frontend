import { useState } from 'react';
import { AccountCircle, Chat, Login, Logout, Menu, MenuOpen, PersonAdd } from '@mui/icons-material';
import {
    AppBar,
    Avatar,
    Box,
    Button,
    Divider,
    Drawer,
    IconButton,
    Skeleton,
    Toolbar,
    Tooltip,
    Typography,
    styled,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import { useAuth } from '../../auth/authContext';
import { MenuIcon } from 'lucide-react';
import { useNavigate } from 'react-router';
import { ChatList } from '../ChatView/ChatList';

const DrawerHeader = styled('div')(({ theme }) => ({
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

interface DrawerContentProps {
    isExpanded: boolean;
    toggleSidebar: () => void;
    onItemClick?: () => void;
}

const DrawerContent: React.FC<DrawerContentProps> = ({ isExpanded, toggleSidebar, onItemClick }) => {
    const theme = useTheme();
    const { user, loading, logout } = useAuth();
    const navigate = useNavigate();

    const handleLoginClick = () => {
        navigate('/login');
        onItemClick?.();
        // Add navigation logic if necessary, e.g., router.push('/login')
    };

    const handleLogoutClick = () => {
        console.log('Logout');
        logout();
        onItemClick?.();
    };

    const handleNewChat = () => {
        console.log('New chat');
        onItemClick?.();
    };

    const handleProfileClick = () => {
        console.log('My Profile');
        onItemClick?.();
    };

    return (
        <>
            <DrawerHeader>
                {isExpanded ? (
                    <>
                        <img src="/assets/cover.png" alt="Xvago Logo" style={{ width: '120px' }} />
                        <Tooltip title="Collapse menu" placement="right">
                            <IconButton onClick={toggleSidebar}>
                                <MenuOpen />
                            </IconButton>
                        </Tooltip>
                    </>
                ) : (
                    <Tooltip title="Expand menu" placement="right">
                        <IconButton
                            onClick={toggleSidebar}
                            sx={{
                                margin: '0 auto',
                                color: theme.palette.text.secondary,
                            }}
                        >
                            <MenuIcon />
                        </IconButton>
                    </Tooltip>
                )}
            </DrawerHeader>

            <Divider />

            <ChatList isExpanded={isExpanded} />

            {/* Authentication Section */}
            <Box sx={{ padding: theme.spacing(2) }}>
                {loading ? (
                    <Typography>Loading...</Typography>
                ) : user ? (
                    // ✅ User is logged in
                    <>
                        {isExpanded ? (
                            <Box display="flex" alignItems="center" gap={2}>
                                <Avatar
                                    alt={user.firstName || 'User'}
                                    // src={user.photoURL || undefined}
                                    sx={{ width: 32, height: 32 }}
                                />
                                <Typography variant="body2">{user.firstName || user.email}</Typography>
                                <NavButton startIcon={<Logout />} onClick={handleLogoutClick} fullWidth>
                                    Logout
                                </NavButton>
                            </Box>
                        ) : (
                            <Tooltip title="Logout" placement="right">
                                <IconButton
                                    onClick={handleLogoutClick}
                                    sx={{
                                        alignSelf: 'center',
                                        color: theme.palette.text.secondary,
                                    }}
                                >
                                    <Logout />
                                </IconButton>
                            </Tooltip>
                        )}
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
                                    <IconButton
                                        onClick={handleLoginClick}
                                        sx={{
                                            alignSelf: 'center',
                                            color: theme.palette.text.secondary,
                                        }}
                                    >
                                        <Login />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        )}
                    </>
                )}
            </Box>
        </>
    );
};

export default DrawerContent;
export const ResponsiveSidebar = ({
    isExpanded,
    setIsExpanded,
}: {
    isExpanded: boolean;
    setIsExpanded: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    // Drawer content with responsive behavior
    const drawerContent = (
        <DrawerContent isExpanded={isMobile ? true : isExpanded} toggleSidebar={() => setIsExpanded(prev => !prev)} />
    );

    return (
        <>
            {/* Mobile App Bar */}
            {isMobile && (
                <AppBar
                    position="fixed"
                    sx={{
                        display: {
                            xs: 'block',
                            sm: 'none',
                            backgroundColor: theme.palette.background.default,
                            boxShadow: 'none',
                        },
                        zIndex: theme.zIndex.drawer + 1,
                    }}
                >
                    <Toolbar>
                        <IconButton
                            color="primary"
                            aria-label="open drawer"
                            edge="start"
                            onClick={() => setIsExpanded(prev => !prev)}
                            sx={{ mr: 2 }}
                        >
                            <Menu />
                        </IconButton>
                        {/* <Typography variant="h6" noWrap component="div">
              Xvago
            </Typography> */}
                    </Toolbar>
                </AppBar>
            )}

            {/* Desktop Permanent Drawer */}
            <Drawer
                variant={isMobile ? 'temporary' : 'permanent'}
                open={isExpanded}
                onClose={() => setIsExpanded(false)}
                ModalProps={{
                    keepMounted: true, // Better open performance on mobile.
                }}
                sx={{
                    display: { xs: 'none', sm: 'block' },
                    '& .MuiDrawer-paper': {
                        boxSizing: 'border-box',
                        width: isExpanded ? 240 : 70,
                        backgroundColor: theme => theme.palette.background.paper,
                        border: 'none',
                        transition: theme.transitions.create('width', {
                            easing: theme.transitions.easing.sharp,
                            duration: theme.transitions.duration.enteringScreen,
                        }),
                    },
                    ...(isMobile && {
                        display: { xs: 'block', sm: 'none' },
                        zIndex: '1800 !important',
                        '& .MuiDrawer-paper': {
                            boxSizing: 'border-box',
                            width: 240,
                        },
                    }),
                }}
            >
                {drawerContent}
            </Drawer>
        </>
    );
};
