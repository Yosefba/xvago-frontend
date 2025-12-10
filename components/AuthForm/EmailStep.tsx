'use client';

import React from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { otpEmailSchema, OTPEmailPayload } from './types';
import { Mail } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useTranslations } from 'next-intl';

interface EmailStepProps {
  onSubmit: (email: string) => Promise<void>;
  isSubmitting: boolean;
}

export default function EmailStep({ onSubmit, isSubmitting }: EmailStepProps) {
  const t = useTranslations('auth.otp');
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
        <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-full">
          <Mail className="h-5 w-5" />
        </div>
      </div>

      <div className="space-y-2 text-center">
        <h2 className="text-foreground text-2xl font-semibold">{t('welcomeTitle')}</h2>
        <p className="text-muted-foreground text-sm leading-relaxed">{t('welcomeDescription')}</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">{t('fields.email')}</Label>
        <Input
          id="email"
          type="email"
          placeholder={t('placeholders.email')}
          autoComplete="email"
          autoFocus
          disabled={isSubmitting}
          {...register('email')}
          className={errors.email ? 'border-destructive focus-visible:ring-destructive' : ''}
        />
        {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? t('sending') : t('continue')}
      </Button>

      <p className="text-muted-foreground text-center text-xs">{t('termsNotice')}</p>
    </form>
  );
}
