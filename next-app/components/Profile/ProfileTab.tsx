'use client';

import React from 'react';
import { UseFormRegister, FieldErrors } from 'react-hook-form';
import { useAuth } from '@/contexts/authContext';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Phone, Mail, X } from 'lucide-react';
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
    <div className="flex flex-col gap-4 p-2 pb-16 md:pb-0">
      {error && (
        <Alert variant="destructive" className="relative">
          <AlertDescription>{error}</AlertDescription>
          <button
            onClick={onClearError}
            className="absolute right-2 top-2 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            <X className="h-4 w-4" />
          </button>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-200 bg-green-50 text-green-900 dark:border-green-800 dark:bg-green-950 dark:text-green-100">
          <AlertDescription>{t('settings.profileUpdated')}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
        <Label className="text-sm font-medium md:min-w-[120px]">
          First Name <span className="text-red-600">*</span>
        </Label>
        <div className="flex-1 md:max-w-[450px]">
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input {...register('firstName')} className="pl-9" disabled={loading} aria-invalid={!!errors.firstName} />
          </div>
          {errors.firstName && <p className="mt-1 text-sm text-destructive">{errors.firstName.message}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
        <Label className="text-sm font-medium md:min-w-[120px]">
          Last Name <span className="text-red-600">*</span>
        </Label>
        <div className="flex-1 md:max-w-[450px]">
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input {...register('lastName')} className="pl-9" disabled={loading} aria-invalid={!!errors.lastName} />
          </div>
          {errors.lastName && <p className="mt-1 text-sm text-destructive">{errors.lastName.message}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
        <Label className="text-sm font-medium md:min-w-[120px]">Phone Number</Label>
        <div className="flex-1 md:max-w-[450px]">
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input {...register('phone')} className="pl-9" placeholder="+1234567890" disabled={loading} aria-invalid={!!errors.phone} />
          </div>
          {errors.phone && <p className="mt-1 text-sm text-destructive">{errors.phone.message}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
        <Label className="text-sm font-medium md:min-w-[120px]">Email</Label>
        <div className="flex-1 md:max-w-[450px]">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={user?.email || ''} className="pl-9" disabled readOnly />
          </div>
        </div>
      </div>
    </div>
  );
};
