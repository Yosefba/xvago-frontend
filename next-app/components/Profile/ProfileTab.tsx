'use client';

import React from 'react';
import { TextField, Box, InputAdornment, Alert, Typography } from '@mui/material';
import { Person, Phone, Email } from '@mui/icons-material';
import { UseFormRegister, FieldErrors } from 'react-hook-form';
import { useAuth } from '@/contexts/authContext';
import { useTranslations } from 'next-intl';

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

export const ProfileTab: React.FC<ProfileTabProps> = ({ register, errors, loading, error, success, onClearError }) => {
  const { user } = useAuth();
  const t = useTranslations();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, m: 0.5, pb: { xs: 4, md: 0 } }}>
      {error && (
        <Alert severity="error" onClose={onClearError}>
          {error}
        </Alert>
      )}

      {success && <Alert severity="success">{t('settings.profileUpdated')}</Alert>}

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: { md: 'space-between' },
          alignItems: { md: 'center' },
          gap: { xs: 0.5, md: 2 },
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 500, minWidth: { md: 120 } }}>
          First Name <span style={{ color: 'red' }}>*</span>
        </Typography>
        <TextField
          {...register('firstName')}
          sx={{ flex: { md: 1 }, maxWidth: { md: 450 } }}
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
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: { md: 'space-between' },
          alignItems: { md: 'center' },
          gap: { xs: 0.5, md: 2 },
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 500, minWidth: { md: 120 } }}>
          Last Name <span style={{ color: 'red' }}>*</span>
        </Typography>
        <TextField
          {...register('lastName')}
          sx={{ flex: { md: 1 }, maxWidth: { md: 450 } }}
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
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: { md: 'space-between' },
          alignItems: { md: 'center' },
          gap: { xs: 0.5, md: 2 },
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 500, minWidth: { md: 120 } }}>
          Phone Number
        </Typography>
        <TextField
          {...register('phone')}
          sx={{ flex: { md: 1 }, maxWidth: { md: 450 } }}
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
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: { md: 'space-between' },
          alignItems: { md: 'center' },
          gap: { xs: 0.5, md: 2 },
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 500, minWidth: { md: 120 } }}>
          Email
        </Typography>
        <TextField
          value={user?.email || ''}
          sx={{ flex: { md: 1 }, maxWidth: { md: 450 } }}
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
    </Box>
  );
};
