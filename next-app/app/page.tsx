'use client';

import { Typography, Button, Box, Container } from '@mui/material';
import { useTheme } from '@mui/material/styles';

export default function Home() {
  const theme = useTheme();

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <Typography variant="h1" color="primary" gutterBottom>
          Xvago
        </Typography>

        <Typography variant="h4" color="text.secondary" textAlign="center">
          Next.js Migration - Phase 1 Complete
        </Typography>

        <Box sx={{ my: 4 }}>
          <Typography variant="body1" paragraph>
            ✅ Next.js 15 with App Router
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ TypeScript configuration
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ Material-UI theme ported
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ Global styles migrated
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ Environment variables configured
          </Typography>
          <Typography variant="body1" paragraph>
            ✅ Provider structure established
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="contained" color="primary">
            Primary Button
          </Button>
          <Button variant="outlined" color="secondary">
            Secondary Button
          </Button>
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ mt: 4 }}>
          Theme Primary: {theme.palette.primary.main}
        </Typography>
      </Box>
    </Container>
  );
}
