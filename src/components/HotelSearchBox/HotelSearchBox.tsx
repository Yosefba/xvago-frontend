import React from 'react';
import { Box } from '@mui/material';
import { useHotelSearch } from './useHotelSearch';
import { AdaptiveSearchBox } from './AdaptiveSearchBox';

interface HotelSearchBoxProps {
  title?: string | null;
}

export const HotelSearchBox: React.FC<HotelSearchBoxProps> = ({ title }) => {
  const { inputValue, setInputValue, options, loading, error, recentSearches, resetSearch, saveToRecentSearches, clearRecentSearches } =
    useHotelSearch();

  return (
    <Box
      sx={{
        width: '100%',
        mx: 'auto',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <AdaptiveSearchBox
        inputValue={inputValue}
        onInputChange={setInputValue}
        options={options}
        loading={loading}
        error={error}
        recentSearches={recentSearches}
        onReset={resetSearch}
        onSaveToRecentSearches={saveToRecentSearches}
        onClearRecentSearches={clearRecentSearches}
      />
    </Box>
  );
};
