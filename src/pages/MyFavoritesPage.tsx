// src/pages/MyFavoritesPage.tsx
import { Box, Container } from '@mui/material';
import { FavoritesList } from '../components/Favorites/FavoritesList';

export function MyFavoritesPage() {
  return (
    <Box
      sx={{
        px: { xs: 2, sm: 3, md: 4 },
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
