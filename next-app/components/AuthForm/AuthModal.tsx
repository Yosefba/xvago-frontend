'use client';

import React from 'react';
import { Modal, Box, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { useRouter, useParams } from 'next/navigation';
import AuthForm from './AuthForm';
import { useAuth } from '../../contexts/authContext';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AuthModal({ open, onClose }: AuthModalProps) {
  const router = useRouter();
  const params = useParams();
  const locale = params?.locale as string || 'en';
  const { redirectAfterLogin } = useAuth();

  const handleSuccess = () => {
    onClose();
    // If there's a redirect path, navigate to it
    if (redirectAfterLogin) {
      router.push(`/${locale}${redirectAfterLogin}`);
    }
  };

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby="auth-modal-title"
      aria-describedby="auth-modal-description"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Box
        sx={{
          position: 'relative',
          bgcolor: 'background.paper',
          borderRadius: 2,
          boxShadow: 24,
          maxWidth: 480,
          width: '90%',
          maxHeight: '90vh',
          overflow: 'auto',
          outline: 'none',
        }}
      >
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: theme => theme.palette.grey[500],
            zIndex: 1,
          }}
        >
          <CloseIcon />
        </IconButton>
        <GoogleOAuthProvider clientId={googleClientId}>
          <AuthForm onSuccess={handleSuccess} />
        </GoogleOAuthProvider>
      </Box>
    </Modal>
  );
}
