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
    };

    const handleLogoutClick = () => {
        console.log('Logout');
        logout();
        onItemClick?.();
    };

    const handleProfileClick = () => {
        console.log('My Profile');
        onItemClick?.();
    };

    return (
        <>
            <DrawerHeader sx={{ backgroundColor: theme.palette.background.default}}>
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
            <Box sx={{ padding: theme.spacing(2), backgroundColor: theme.palette.background.default }}>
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

    // Drawer content 
    const drawerContent = (
        <DrawerContent 
            isExpanded={isExpanded} // Pass the actual state for both mobile/desktop
            toggleSidebar={() => setIsExpanded(prev => !prev)} 
        />
    );

    return (
        <>
            {/* Unified AppBar for both desktop and mobile */}
            <AppBar
                position="fixed"
                sx={{
                    backgroundColor: theme.palette.background.paper,
                    boxShadow: 'none',
                    zIndex: theme.zIndex.drawer + 1, // AppBar above drawer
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

                </Toolbar>
            </AppBar>

            <Drawer
                variant="temporary" 
                anchor="left" 
                open={isExpanded} 
                transitionDuration={250}
                
                onClose={() => {
                    if (isMobile) { 
                        setIsExpanded(false);
                    }
                }}
                ModalProps={{
                    keepMounted: true, 
                }}
                // Make backdrop invisible if it somehow appears on desktop
                BackdropProps={{
                    invisible: !isMobile,
                }}
                sx={{
                    zIndex: theme.zIndex.drawer,
                    '& .MuiDrawer-paper': {
                        boxSizing: 'border-box',
                        backgroundColor: theme => theme.palette.background.default,
                        border: 'none',
                        boxShadow: 'none',
                        // Ensure it behaves like a permanent drawer on desktop
                        ...(isMobile && {
                            // Specific styles only for mobile temporary drawer
                            // zIndex for mobile temporary drawer if needed higher
                            // width is handled above  
                        }),
                    },
                }}
            >
                {/* Wrapper to prevent shrinking if needed, often useful with custom content */}
                <Box
                    sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    {drawerContent}
                </Box>
            </Drawer>
        </>
    );
};