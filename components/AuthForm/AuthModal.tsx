'use client';

import React from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { useRouter, useParams } from 'next/navigation';
import { Dialog, DialogContent } from '@/components/ui/dialog';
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
    if (redirectAfterLogin) {
      router.push(`/${locale}${redirectAfterLogin}`);
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      onClose();
    }
  };

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          className="max-h-[90vh] overflow-y-auto p-0 sm:max-w-[480px]"
          aria-describedby="auth-modal-description"
        >
          <div className="p-6">
            <AuthForm onSuccess={handleSuccess} />
          </div>
        </DialogContent>
      </Dialog>
    </GoogleOAuthProvider>
  );
}
