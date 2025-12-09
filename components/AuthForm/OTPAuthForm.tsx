'use client';

import React, { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSnackbar } from 'notistack';
import { GoogleLogin } from '@react-oauth/google';
import { Loader2 } from 'lucide-react';

import { sendOTP, verifyOTP, completeSignup, loginWithGoogle } from '../../lib/api/auth';
import { useAuth } from '../../contexts/authContext';
import { parseAxiosError } from '../../utils/errorHandler';
import { OTPStep, GooglePayload } from './types';

import EmailStep from './EmailStep';
import CodeStep from './CodeStep';
import NameStep from './NameStep';
import { Separator } from '../ui/separator';

interface OTPAuthFormProps {
  onSuccess?: () => void;
}

export default function OTPAuthForm({ onSuccess }: OTPAuthFormProps = {}) {
  const [step, setStep] = useState<OTPStep>('email');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(3);

  const router = useRouter();
  const params = useParams();
  const locale = params?.locale as string || 'en';
  const { setUser } = useAuth();
  const { enqueueSnackbar } = useSnackbar();

  /** ------------------- Step 1: Send OTP ------------------- */
  const handleSendOTP = async (emailInput: string) => {
    setIsSubmitting(true);
    try {
      await sendOTP(emailInput);
      setEmail(emailInput);
      setStep('code');
      setAttemptsLeft(3); // Reset attempts
      enqueueSnackbar('Code sent! Check your email.', { variant: 'success' });
    } catch (err) {
      const { message } = parseAxiosError(err);
      enqueueSnackbar(message, { variant: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  /** ------------------- Step 2: Verify OTP ------------------- */
  const handleVerifyOTP = async (code: string) => {
    setIsSubmitting(true);
    try {
      const result = await verifyOTP(email, code);

      if (result.isNewUser) {
        // New user → collect name
        setStep('name');
      } else {
        // Existing user → logged in
        if (result.user) {
          setUser(result.user);
        }
        handleSuccess();
      }
    } catch (err: unknown) {
      const { message } = parseAxiosError(err);

      // Handle rate limiting or attempt tracking
      if (err && typeof err === 'object' && 'response' in err && err.response && typeof err.response === 'object' && 'data' in err.response && err.response.data && typeof err.response.data === 'object' && 'attemptsLeft' in err.response.data) {
        setAttemptsLeft(err.response.data.attemptsLeft as number);
      } else {
        setAttemptsLeft(prev => Math.max(0, prev - 1));
      }

      enqueueSnackbar(message, { variant: 'error' });
      throw err; // Re-throw to allow CodeStep to clear the input
    } finally {
      setIsSubmitting(false);
    }
  };

  /** ------------------- Step 3: Complete Signup (new users) ------------------- */
  const handleCompleteSignup = async (firstName: string, lastName: string) => {
    setIsSubmitting(true);
    try {
      const result = await completeSignup(email, firstName, lastName);
      setUser(result.user);
      enqueueSnackbar('Account created successfully!', { variant: 'success' });
      handleSuccess();
    } catch (err) {
      const { message } = parseAxiosError(err);
      enqueueSnackbar(message, { variant: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  /** ------------------- Resend OTP ------------------- */
  const handleResendOTP = async () => {
    try {
      await sendOTP(email);
      setAttemptsLeft(3); // Reset attempts
      enqueueSnackbar('New code sent!', { variant: 'success' });
    } catch (err) {
      const { message } = parseAxiosError(err);
      enqueueSnackbar(message, { variant: 'error' });
      throw err; // Re-throw to handle in CodeStep
    }
  };

  /** ------------------- Google Sign-in ------------------- */
  const handleGoogleSuccess = async (credentialResponse: { credential?: string }) => {
    const idToken = credentialResponse?.credential;
    if (!idToken) {
      enqueueSnackbar('Google did not return an ID token', { variant: 'error' });
      return;
    }

    setIsSubmitting(true);
    const payload: GooglePayload = { idToken };
    try {
      const resp = await loginWithGoogle(payload);
      setUser(resp.user);
      handleSuccess();
    } catch (err) {
      const { message } = parseAxiosError(err);
      enqueueSnackbar(message, { variant: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  /** ------------------- Success Handler ------------------- */
  const handleSuccess = () => {
    if (onSuccess) {
      onSuccess();
    } else {
      router.push(`/${locale}/`);
    }
  };

  /** ------------------- Back to Email ------------------- */
  const handleBackToEmail = () => {
    setStep('email');
    setEmail('');
  };

  return (
    <div className="relative w-full max-w-[420px]">
      {isSubmitting && (
        <div className="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-background/80 backdrop-blur-sm">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="sr-only">Processing</span>
        </div>
      )}

      <div className="relative overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm">
        <div className="p-6 sm:p-8">
          {/* Step Rendering */}
          {step === 'email' && <EmailStep onSubmit={handleSendOTP} isSubmitting={isSubmitting} />}

          {step === 'code' && (
            <CodeStep
              email={email}
              onSubmit={handleVerifyOTP}
              onResend={handleResendOTP}
              onBack={handleBackToEmail}
              isSubmitting={isSubmitting}
              attemptsLeft={attemptsLeft}
            />
          )}

          {step === 'name' && <NameStep email={email} onSubmit={handleCompleteSignup} isSubmitting={isSubmitting} />}

          {/* Google Sign-in (only on email step) */}
          {step === 'email' && (
            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3 text-muted-foreground">
                <Separator className="flex-1" />
                <span className="text-xs font-medium uppercase tracking-[0.08em]">Or</span>
                <Separator className="flex-1" />
              </div>
              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => enqueueSnackbar('Google sign-in failed', { variant: 'error' })}
                  shape="rectangular"
                  width="280"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
