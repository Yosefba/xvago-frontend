'use client';

import React from 'react';
import OTPAuthForm from './OTPAuthForm';

/** ------------------------------------------------------------------ */
interface AuthFormProps {
  onSuccess?: () => void;
}

export default React.memo(function AuthForm({ onSuccess }: AuthFormProps = {}) {
  return (
    <div className="w-full max-w-md">
      <OTPAuthForm onSuccess={onSuccess} />
    </div>
  );
});
