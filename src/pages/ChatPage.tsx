import React, { useEffect, useState } from 'react';
import { Box, CircularProgress, Paper, Typography, useMediaQuery, useTheme } from '@mui/material';
import { ResponsiveSidebar } from '../components/Sidebar/Sidebar';
import { ChatView } from '../components/ChatView/ChatView';

const ChatPage: React.FC = () => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isConnected, setIsConnected] = useState(true);
    const [error, setError] = useState('');
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'), {
        // Prevents a hydration mismatch when doing SSR
        noSsr: true,
    });

    // Compute margin **directly** on each render
    const marginLeft = isMobile ? '0' : isExpanded ? '240px' : '70px';

    return (
        <Box sx={{ display: 'flex', height: '100vh' }}>
            <ResponsiveSidebar isExpanded={isExpanded} setIsExpanded={setIsExpanded} />

            <Box
                sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    bgcolor: t => t.palette.background.default,
                    marginLeft,
                    transition: 'margin-left 225ms cubic-bezier(0,0,0.2,1) 0ms',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    mt: '56px',
                }}
            >
                <ConnectionBanner isConnected={isConnected} />

                {error && (
                    <Box
                        sx={{
                            p: 2,
                            bgcolor: 'error.light',
                            color: 'error.contrastText',
                        }}
                    >
                        <Typography variant="body2" aria-live="assertive">
                            {error}
                        </Typography>
                    </Box>
                )}

                <ChatView />
            </Box>
        </Box>
    );
};

export default ChatPage;

/* --------------------------------------------------------------
   ConnectionBanner – shows a small notice when the socket is
   disconnected.  Memoised because its props never change.
   -------------------------------------------------------------- */
const ConnectionBanner = React.memo(({ isConnected }: { isConnected: boolean }) => {
    if (isConnected) return null;

    return (
        <Box
            sx={{
                position: 'absolute',
                top: 8,
                left: 0,
                right: 0,
                zIndex: 1000,
                display: 'flex',
                justifyContent: 'center',
            }}
        >
            <Paper
                elevation={3}
                sx={{
                    px: 2,
                    py: 1,
                    bgcolor: 'error.main',
                    color: 'error.contrastText',
                    borderRadius: 20,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                }}
            >
                <CircularProgress size={16} sx={{ color: 'inherit' }} />
                <Typography variant="body2">Connection lost. Reconnecting…</Typography>
            </Paper>
        </Box>
    );
});
