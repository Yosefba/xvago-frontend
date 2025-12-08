'use client';

import React from 'react';
import { CheckCircle2, Globe2, Mail, Phone, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface CustomerDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  nationality: string;
  nationalityName?: string;
}

interface CustomerDetailsFormProps {
  customerDetails: CustomerDetails;
  onInputChange: (field: keyof CustomerDetails) => (e: React.ChangeEvent<HTMLInputElement>) => void;
  onNationalityChange?: (countryCode: string, countryName: string) => void;
  locked?: boolean;
  onEdit?: () => void;
}

export const CustomerDetailsForm: React.FC<CustomerDetailsFormProps> = ({ customerDetails, onInputChange, locked = false, onEdit }) => {
  if (locked) {
    return (
      <Card className="border-border/60 bg-muted/40 mb-3">
        <CardHeader className="flex flex-row items-center gap-2 pb-4">
          <CardTitle className="text-foreground text-lg font-semibold">Your Details</CardTitle>
          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <User className="text-muted-foreground h-4 w-4" />
            <div>
              <p className="text-muted-foreground text-xs tracking-wide uppercase">Name</p>
              <p className="text-foreground text-sm font-medium">
                {customerDetails.firstName} {customerDetails.lastName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Mail className="text-muted-foreground h-4 w-4" />
            <div>
              <p className="text-muted-foreground text-xs tracking-wide uppercase">Email</p>
              <p className="text-foreground text-sm font-medium">{customerDetails.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Phone className="text-muted-foreground h-4 w-4" />
            <div>
              <p className="text-muted-foreground text-xs tracking-wide uppercase">Phone</p>
              <p className="text-foreground text-sm font-medium">{customerDetails.phone}</p>
            </div>
          </div>

          {customerDetails.nationality && (
            <div className="flex items-center gap-3">
              <Globe2 className="text-muted-foreground h-4 w-4" />
              <div>
                <p className="text-muted-foreground text-xs tracking-wide uppercase">Country/Region</p>
                <p className="text-foreground text-sm font-medium">
                  {customerDetails.nationalityName || customerDetails.nationality || 'Not specified'}
                </p>
              </div>
            </div>
          )}

          {onEdit && (
            <Button variant="outline" size="lg" className="mt-2 w-full" onClick={onEdit}>
              Change Details
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/60 bg-card mb-3">
      <CardHeader className="pb-4">
        <CardTitle className="text-foreground text-lg font-semibold">Your Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="firstName">First Name</Label>
            <Input
              id="firstName"
              value={customerDetails.firstName}
              onChange={onInputChange('firstName')}
              required
              autoComplete="given-name"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              value={customerDetails.lastName}
              onChange={onInputChange('lastName')}
              required
              autoComplete="family-name"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={customerDetails.email} onChange={onInputChange('email')} required autoComplete="email" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" type="tel" value={customerDetails.phone} onChange={onInputChange('phone')} required autoComplete="tel" />
        </div>
      </CardContent>
    </Card>
  );
};
