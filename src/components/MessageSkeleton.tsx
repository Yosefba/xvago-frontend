import React from 'react';
import { Box, Paper, Avatar, Skeleton } from '@mui/material';
import { SmartToy } from '@mui/icons-material';

export const MessageSkeleton: React.FC = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        gap: 1,
        mb: 2,
        px: 1,
      }}
    >
      <Avatar
        sx={{
          width: 32,
          height: 32,
          bgcolor: 'primary.main',
          mt: 1,
        }}
      >
        <SmartToy sx={{ fontSize: 20 }} />
      </Avatar>

      <Paper
        elevation={1}
        sx={{
          p: 2,
          bgcolor: 'background.paper',
          borderRadius: 2,
          borderTopLeftRadius: 0.5,
          minWidth: 200,
          maxWidth: '70%',
        }}
      >
        <Skeleton variant="text" width="80%" height={20} />
        <Skeleton variant="text" width="60%" height={20} />
        <Skeleton variant="text" width="40%" height={20} />
      </Paper>
    </Box>
  );
};