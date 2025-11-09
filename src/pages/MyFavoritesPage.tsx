// src/pages/MyFavoritesPage.tsx
import { Box, Container } from '@mui/material';
import { FavoritesList } from '../components/Favorites/FavoritesList';

export function MyFavoritesPage() {
  return (
    <Box
      sx={{
        py: { xs: 3, md: 5 },
        px: { xs: 2, sm: 3, md: 4 },
        mt: 8,
        overflowY: 'auto',
        flex: 1,
      }}
    >
      <Container maxWidth="xl">
        <FavoritesList />
      </Container>
    </Box>
  );
}
