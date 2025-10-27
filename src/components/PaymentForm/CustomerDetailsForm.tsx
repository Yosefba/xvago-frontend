import React from 'react';
import { Box, TextField, Typography, Paper } from '@mui/material';

interface CustomerDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

interface CustomerDetailsFormProps {
  customerDetails: CustomerDetails;
  onInputChange: (field: keyof CustomerDetails) => (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const CustomerDetailsForm: React.FC<CustomerDetailsFormProps> = ({ customerDetails, onInputChange }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 3 },
        mb: 3,
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'white',
      }}
    >
      <Typography
        variant="h6"
        sx={{
          mb: 2.5,
          fontSize: '1.125rem',
          fontWeight: 600,
          color: 'text.primary',
        }}
      >
        Your Details
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
          <TextField
            label="First Name"
            value={customerDetails.firstName}
            onChange={onInputChange('firstName')}
            fullWidth
            required
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 1.5,
              },
            }}
          />
          <TextField
            label="Last Name"
            value={customerDetails.lastName}
            onChange={onInputChange('lastName')}
            fullWidth
            required
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 1.5,
              },
            }}
          />
        </Box>

        <TextField
          label="Email"
          type="email"
          value={customerDetails.email}
          onChange={onInputChange('email')}
          fullWidth
          required
          variant="outlined"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 1.5,
            },
          }}
        />

        <TextField
          label="Phone"
          type="tel"
          value={customerDetails.phone}
          onChange={onInputChange('phone')}
          fullWidth
          required
          variant="outlined"
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 1.5,
            },
          }}
        />
      </Box>
    </Paper>
  );
};
