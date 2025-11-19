import React from 'react';
import { Box, Typography, Paper, Alert } from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { PrebookResponse } from '../../types/general';

interface BookingSummaryProps {
  prebookData: PrebookResponse;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({ prebookData }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 3 },
        mt: 3,
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: '#fafbfc',
      }}
    >
      <Typography
        variant="subtitle2"
        sx={{
          mb: 1.5,
          fontSize: '0.875rem',
          fontWeight: 600,
          color: 'text.secondary',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}
      >
        Booking Summary
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary">
            Room
          </Typography>
          <Typography variant="body2" fontWeight={500}>
            {prebookData.rate.roomName}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="body2" color="text.secondary">
            Meal Plan
          </Typography>
          <Typography variant="body2" fontWeight={500}>
            {prebookData.rate.meal}
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            pt: 1.5,
            mt: 1.5,
            borderTop: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="body1" fontWeight={600} color="text.primary">
            Payment total
          </Typography>
          <Typography variant="body1" fontWeight={600} color="text.primary">
            {prebookData.rate.currency} {prebookData.rate.amount}
          </Typography>
        </Box>

        {prebookData.rate.taxesNotIncluded && prebookData.rate.taxesNotIncluded.length > 0 && (
          <Box
            sx={{
              mt: 2,
              p: 2,
              borderRadius: 1.5,
              backgroundColor: 'grey.50',
              border: '1px solid',
              borderColor: 'grey.200',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <InfoOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
              <Typography variant="body2" fontWeight={500} color="text.secondary">
                To pay upon arrival (not included in the price):
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              {prebookData.rate.taxesNotIncluded.map((tax, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {tax.name}
                  </Typography>
                  <Typography variant="body2" fontWeight={500} color="text.primary">
                    {tax.currency} {tax.amount}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {prebookData.cancellation.freeCancellationBefore && (
          <Alert severity="success" sx={{ mt: 2 }}>
            Free cancellation until{' '}
            {new Date(prebookData.cancellation.freeCancellationBefore).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, // User's timezone
              timeZoneName: 'shortGeneric',
            })}
          </Alert>
        )}
      </Box>
    </Paper>
  );
};
