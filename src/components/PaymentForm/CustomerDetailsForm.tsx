import React from 'react';
import { Box, TextField, Typography, Paper, Button, Alert } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import PublicIcon from '@mui/icons-material/Public';
import { NationalityPicker } from '../NationalityPicker';

interface CustomerDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  nationality: string;
  nationalityName?: string;
}

interface CustomerDetailsFormProps {
  customerDetails: CustomerDetails;
  onInputChange: (field: keyof CustomerDetails) => (e: React.ChangeEvent<HTMLInputElement>) => void;
  onNationalityChange?: (countryCode: string, countryName: string) => void;
  locked?: boolean;
  onEdit?: () => void;
}

export const CustomerDetailsForm: React.FC<CustomerDetailsFormProps> = ({
  customerDetails,
  onInputChange,
  onNationalityChange,
  locked = false,
  onEdit,
}) => {
  // Render locked summary view
  if (locked) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3 },
          mb: 3,
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: '#fafbfc',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
          <Typography
            variant="h6"
            sx={{
              fontSize: '1.125rem',
              fontWeight: 600,
              color: 'text.primary',
            }}
          >
            Your Details
          </Typography>
          <CheckCircleIcon sx={{ fontSize: '1.25rem', color: 'success.main' }} />
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <PersonIcon sx={{ fontSize: '1.25rem', color: 'text.secondary' }} />
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}>
                Name
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {customerDetails.firstName} {customerDetails.lastName}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <EmailIcon sx={{ fontSize: '1.25rem', color: 'text.secondary' }} />
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}>
                Email
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {customerDetails.email}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <PhoneIcon sx={{ fontSize: '1.25rem', color: 'text.secondary' }} />
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}>
                Phone
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {customerDetails.phone}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <PublicIcon sx={{ fontSize: '1.25rem', color: 'text.secondary' }} />
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}>
                Country/Region
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {customerDetails.nationalityName || customerDetails.nationality || 'Not specified'}
              </Typography>
            </Box>
          </Box>
        </Box>

        {onEdit && (
          <Button
            variant="outlined"
            fullWidth
            onClick={onEdit}
            sx={{
              py: 1.5,
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 1.5,
              borderColor: 'divider',
              color: 'text.primary',
              '&:hover': {
                borderColor: 'text.secondary',
                backgroundColor: 'rgba(0, 0, 0, 0.02)',
              },
            }}
          >
            Change Details
          </Button>
        )}
      </Paper>
    );
  }

  // Render editable form view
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
          />
          <TextField
            label="Last Name"
            value={customerDetails.lastName}
            onChange={onInputChange('lastName')}
            fullWidth
            required
            variant="outlined"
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
        />

        <TextField
          label="Phone"
          type="tel"
          value={customerDetails.phone}
          onChange={onInputChange('phone')}
          fullWidth
          required
          variant="outlined"
        />

        {/* <NationalityPicker
          value={customerDetails.nationality}
          onChange={(code, name) => {
            if (onNationalityChange) {
              onNationalityChange(code, name);
            }
          }}
          label="Country/Region"
          required
        /> */}
      </Box>
    </Paper>
  );
};
