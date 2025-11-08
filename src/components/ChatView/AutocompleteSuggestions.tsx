import { Box, Chip } from '@mui/material';

interface AutocompleteSuggestionsProps {
  suggestions: string[];
  sending: boolean;
  onSuggestionClick: (suggestion: string) => void;
}

export const AutocompleteSuggestions: React.FC<AutocompleteSuggestionsProps> = ({
  suggestions,
  sending,
  onSuggestionClick,
}) => {
  if (suggestions.length === 0 || sending) {
    return <Box minHeight={40} />;
  }

  return (
    <Box minHeight={40}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 1,
          px: 1.5,
          pb: 1,
        }}
      >
        {suggestions.map((suggestion, index) => (
          <Chip
            key={index}
            label={suggestion}
            size="small"
            onClick={() => onSuggestionClick(suggestion)}
            sx={{
              height: 32,
              borderRadius: 2.5,
              fontSize: '0.8rem',
              fontWeight: 500,
              backgroundColor: 'rgba(0, 0, 0, 0.05)',
              color: 'text.secondary',
              border: '1px solid rgba(0, 0, 0, 0.1)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: 'primary.main',
                color: 'white',
                borderColor: 'primary.main',
                transform: 'translateY(-1px)',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              },
              '& .MuiChip-label': {
                px: 2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              },
            }}
          />
        ))}
      </Box>
    </Box>
  );
};
