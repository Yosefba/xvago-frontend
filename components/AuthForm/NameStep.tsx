'use client';

import React from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { otpNameSchema, OTPNamePayload } from './types';
import { UserPlus } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

interface NameStepProps {
  email: string;
  onSubmit: (firstName: string, lastName: string) => Promise<void>;
  isSubmitting: boolean;
}

export default function NameStep({ email, onSubmit, isSubmitting }: NameStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OTPNamePayload>({
    resolver: zodResolver(otpNameSchema),
  });

  const handleFormSubmit: SubmitHandler<OTPNamePayload> = async data => {
    await onSubmit(data.firstName, data.lastName);
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit(handleFormSubmit)}>
      <div className="flex justify-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
          <UserPlus className="h-5 w-5" />
        </div>
      </div>

      <div className="space-y-2 text-center">
        <h2 className="text-2xl font-semibold text-foreground">Complete your profile</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          You&apos;re almost there! Let us know your name to finish setting up your account.
        </p>
      </div>

      <div className="grid gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">First name</Label>
          <Input
            id="firstName"
            placeholder="John"
            autoComplete="given-name"
            autoFocus
            disabled={isSubmitting}
            {...register('firstName')}
            className={errors.firstName ? 'border-destructive focus-visible:ring-destructive' : ''}
          />
          {errors.firstName && <p className="text-sm text-destructive">{errors.firstName.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="lastName">Last name</Label>
          <Input
            id="lastName"
            placeholder="Doe"
            autoComplete="family-name"
            disabled={isSubmitting}
            {...register('lastName')}
            className={errors.lastName ? 'border-destructive focus-visible:ring-destructive' : ''}
          />
          {errors.lastName && <p className="text-sm text-destructive">{errors.lastName.message}</p>}
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Creating account for: <span className="font-semibold text-foreground">{email}</span>
      </p>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Creating account...' : 'Create account'}
      </Button>
    </form>
  );
}
