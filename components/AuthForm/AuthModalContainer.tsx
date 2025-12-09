'use client';

import React from 'react';
import { useAuth } from '@/contexts/authContext';
import AuthModal from './AuthModal';

/**
 * Container component that renders the AuthModal based on auth context state.
 * This should be included in the app's provider tree to enable the auth modal globally.
 */
export default function AuthModalContainer() {
  const { showAuthModal, closeAuthModal } = useAuth();

  return <AuthModal open={showAuthModal} onClose={closeAuthModal} />;
}
