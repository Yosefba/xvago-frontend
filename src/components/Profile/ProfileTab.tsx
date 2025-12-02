import React from 'react';
import { TextField, Box, InputAdornment, Alert } from '@mui/material';
import { Person, Phone, Email } from '@mui/icons-material';
import { UseFormRegister, FieldErrors } from 'react-hook-form';
import { useAuth } from '../../auth/authContext';

export interface ProfileFormData {
  firstName: string;
  lastName: string;
  phone?: string;
}

interface ProfileTabProps {
  register: UseFormRegister<ProfileFormData>;
  errors: FieldErrors<ProfileFormData>;
  loading: boolean;
  error: string | null;
  success: boolean;
  onClearError: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  register,
  errors,
  loading,
  error,
  success,
  onClearError,
}) => {
  const { user } = useAuth();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {error && (
        <Alert severity="error" onClose={onClearError}>
          {error}
        </Alert>
      )}

      {success && <Alert severity="success">Profile updated successfully!</Alert>}

      <TextField
        {...register('firstName')}
        label="First Name"
        required
        fullWidth
        error={!!errors.firstName}
        helperText={errors.firstName?.message}
        disabled={loading}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Person fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />

      <TextField
        {...register('lastName')}
        label="Last Name"
        required
        fullWidth
        error={!!errors.lastName}
        helperText={errors.lastName?.message}
        disabled={loading}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Person fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />

      <TextField
        {...register('phone')}
        label="Phone Number"
        fullWidth
        error={!!errors.phone}
        helperText={errors.phone?.message}
        disabled={loading}
        placeholder="+1234567890"
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Phone fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />

      <TextField
        label="Email"
        value={user?.email || ''}
        fullWidth
        disabled
        slotProps={{
          input: {
            readOnly: true,
            startAdornment: (
              <InputAdornment position="start">
                <Email fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />
    </Box>
  );
};
