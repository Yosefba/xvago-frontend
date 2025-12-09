'use client';

import React from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { otpEmailSchema, OTPEmailPayload } from './types';
import { Mail } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

interface EmailStepProps {
  onSubmit: (email: string) => Promise<void>;
  isSubmitting: boolean;
}

export default function EmailStep({ onSubmit, isSubmitting }: EmailStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OTPEmailPayload>({
    resolver: zodResolver(otpEmailSchema),
  });

  const handleFormSubmit: SubmitHandler<OTPEmailPayload> = async data => {
    await onSubmit(data.email);
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit(handleFormSubmit)}>
      <div className="flex justify-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Mail className="h-5 w-5" />
        </div>
      </div>

      <div className="space-y-2 text-center">
        <h2 className="text-2xl font-semibold text-foreground">Welcome</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Enter your email to get started. We&apos;ll send you a secure code to sign in.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          autoFocus
          disabled={isSubmitting}
          {...register('email')}
          className={errors.email ? 'border-destructive focus-visible:ring-destructive' : ''}
        />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Sending...' : 'Continue'}
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        By continuing, you agree to our Terms of Service and Privacy Policy
      </p>
    </form>
  );
}
