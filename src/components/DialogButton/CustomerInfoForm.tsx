import { TextField, Box, Paper, Typography, InputAdornment } from '@mui/material';
import { Person, Email, Phone, CheckCircle } from '@mui/icons-material';
import { ChangeEvent } from 'react';

export type CustomerInfo = {
  firstName: string;
  lastName: string;
  email: string;
  emailConfirm: string;
  phone: string;
};

type FieldError = string | undefined;

export interface CustomerInfoFormProps {
  info: CustomerInfo;
  fieldErrors: Partial<CustomerInfo>;
  touchedFields: Set<keyof CustomerInfo>;
  isLoading: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onBlur: (field: keyof CustomerInfo) => void;
}

/**
 * CustomerInfoForm displays customer information input fields.
 * This component is separated so it can be shown immediately,
 * even while the Stripe payment form is loading.
 */
export function CustomerInfoForm({
  info,
  fieldErrors,
  touchedFields,
  isLoading,
  onChange,
  onBlur,
}: CustomerInfoFormProps) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        backgroundColor: 'background.paper',
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, fontSize: '1.125rem' }}>
        Customer Information
      </Typography>

      <Box sx={{ display: 'grid', gap: 2.5 }}>
        {/* First Name */}
        <TextField
          label="First Name"
          name="firstName"
          value={info.firstName}
          onChange={onChange}
          onBlur={() => onBlur('firstName')}
          error={touchedFields.has('firstName') && !!fieldErrors.firstName}
          helperText={touchedFields.has('firstName') ? fieldErrors.firstName : ' '}
          required
          fullWidth
          autoComplete="given-name"
          disabled={isLoading}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Person fontSize="small" color="action" />
                </InputAdornment>
              ),
            },
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              transition: 'all 0.2s ease',
            },
          }}
        />

        {/* Last Name */}
        <TextField
          label="Last Name"
          name="lastName"
          value={info.lastName}
          onChange={onChange}
          onBlur={() => onBlur('lastName')}
          error={touchedFields.has('lastName') && !!fieldErrors.lastName}
          helperText={touchedFields.has('lastName') ? fieldErrors.lastName : ' '}
          required
          fullWidth
          autoComplete="family-name"
          disabled={isLoading}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Person fontSize="small" color="action" />
                </InputAdornment>
              ),
            },
          }}
        />

        {/* Email */}
        <TextField
          label="Email Address"
          name="email"
          type="email"
          value={info.email}
          onChange={onChange}
          onBlur={() => onBlur('email')}
          error={touchedFields.has('email') && !!fieldErrors.email}
          helperText={touchedFields.has('email') ? fieldErrors.email : ' '}
          required
          fullWidth
          autoComplete="email"
          disabled={isLoading}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Email fontSize="small" color="action" />
                </InputAdornment>
              ),
            },
          }}
        />

        {/* Confirm Email */}
        <TextField
          label="Confirm Email"
          name="emailConfirm"
          type="email"
          value={info.emailConfirm}
          onChange={onChange}
          onBlur={() => onBlur('emailConfirm')}
          error={touchedFields.has('emailConfirm') && !!fieldErrors.emailConfirm}
          helperText={touchedFields.has('emailConfirm') ? fieldErrors.emailConfirm : ' '}
          required
          fullWidth
          autoComplete="email"
          disabled={isLoading}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Email fontSize="small" color="action" />
                </InputAdornment>
              ),
              endAdornment: info.email && info.emailConfirm && info.email === info.emailConfirm && (
                <InputAdornment position="end">
                  <CheckCircle fontSize="small" color="success" />
                </InputAdornment>
              ),
            },
          }}
        />

        {/* Phone */}
        <TextField
          label="Phone Number"
          name="phone"
          type="tel"
          value={info.phone}
          onChange={onChange}
          onBlur={() => onBlur('phone')}
          error={touchedFields.has('phone') && !!fieldErrors.phone}
          helperText={touchedFields.has('phone') ? fieldErrors.phone : 'Include country code (e.g., +1)'}
          required
          fullWidth
          autoComplete="tel"
          disabled={isLoading}
          placeholder="+1 (555) 123-4567"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Phone fontSize="small" color="action" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>
    </Paper>
  );
}
