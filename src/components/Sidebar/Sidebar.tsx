import { useState } from 'react';
import {
    AccountCircle,
    ArrowRightAltOutlined,
    Chat,
    Login,
    Logout,
    Menu,
    MenuOpen,
    PersonAdd,
} from '@mui/icons-material';
import {
    AppBar,
    Avatar,
    Backdrop,
    Box,
    Button,
    Divider,
    Drawer,
    IconButton,
    Paper,
    Skeleton,
    Toolbar,
    Tooltip,
    Typography,
    styled,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import { useAuth } from '../../auth/authContext';
import { MenuIcon, PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router';
import { ChatList } from '../ChatView/ChatList';
import { TbAlignJustified, TbMessageCirclePlus } from 'react-icons/tb';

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
            <DrawerHeader sx={{ backgroundColor: theme.palette.background.default, pl: 2 }}>
                <img src="/assets/pXvago-nbg.png" alt="Xvago Logo" style={{ width: '140px' }} />
                <Tooltip title="Collapse menu" placement="right">
                    <IconButton onClick={toggleSidebar}>
                        <MenuOpen />
                    </IconButton>
                </Tooltip>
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
    const navigate = useNavigate();
    // Drawer content with responsive behavior
    const drawerContent = (
        <DrawerContent isExpanded={isMobile ? true : isExpanded} toggleSidebar={() => setIsExpanded(prev => !prev)} />
    );

    return (
        <>
            {/* Unified AppBar for both desktop and mobile */}
            <AppBar
                position="fixed"
                sx={{
                    boxShadow: 'none',
                    zIndex: theme.zIndex.drawer - 1,
                    borderRadius: 0,
                }}
            >
                <Toolbar>
                    <>
                        {!isMobile ? (
                            <Tooltip title="Collapse menu" placement="right">
                                <IconButton
                                    color="primary"
                                    aria-label="open drawer"
                                    edge="start"
                                    onClick={() => setIsExpanded(prev => !prev)}
                                    sx={{ mr: 2 }}
                                >
                                    <img src="/assets/image.png" alt="Xvago Logo" style={{ width: '40px' }} />
                                </IconButton>
                            </Tooltip>
                        ) : (
                            <Tooltip title={isExpanded ? 'Collapse menu' : 'Open menu'} placement="right">
                                <IconButton
                                    onClick={() => setIsExpanded(prev => !prev)}
                                    aria-label="open drawer"
                                    edge="start"
                                >
                                    <TbAlignJustified color="black" />
                                </IconButton>
                            </Tooltip>
                        )}
                    </>

                    {isMobile && (
                        <Tooltip title="New chat" placement="right" sx={{ marginLeft: 'auto' }}>
                            <IconButton onClick={() => navigate('/')}>
                                <TbMessageCirclePlus color="black" />
                            </IconButton>
                        </Tooltip>
                    )}
                    {!isMobile && (
                        <Paper
                            sx={{
                                boxShadow: '0 4px 12px rgba(0, 0, 0, .04)',
                                borderRadius: 4,
                                border: `1px solid ${theme.palette.divider}`,
                            }}
                        >
                            <Tooltip title={isExpanded ? 'Collapse menu' : 'Open menu'} placement="right">
                                <IconButton onClick={() => setIsExpanded(prev => !prev)}>
                                    <TbAlignJustified color="black" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="New chat" placement="right">
                                <IconButton onClick={() => navigate('/')}>
                                    <TbMessageCirclePlus color="black" />
                                </IconButton>
                            </Tooltip>
                        </Paper>
                    )}
                    {/* Optional Title */}
                    {/* <Typography variant="h6" noWrap component="div">
                        Xvago
                    </Typography> */}
                </Toolbar>
            </AppBar>

            {isMobile && isExpanded && (
                <Backdrop
                    open={true}
                    transitionDuration={300}
                    sx={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: theme.zIndex.drawer - 1 }}
                    onClick={() => setIsExpanded(false)}
                />
            )}
            {/* Permanent Drawer on Desktop / Temporary on Mobile */}
            <Drawer
                variant="persistent"
                open={isExpanded}
                onClose={(event, reason) => {
                    if (reason !== 'backdropClick' && reason !== 'escapeKeyDown') {
                        setIsExpanded(false);
                    }
                }}
                transitionDuration={300}
                slotProps={{ backdrop: { appear: true } }}
                sx={{
                    '& .MuiDrawer-paper': {
                        boxSizing: 'border-box',
                        backgroundColor: theme => theme.palette.background.default,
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
                {drawerContent}
            </Drawer>
        </>
    );
};
