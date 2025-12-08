'use client';

import React from 'react';
import { Info } from 'lucide-react';
import { PrebookResponse } from '@/lib/api/bookings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface BookingSummaryProps {
  prebookData: PrebookResponse;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({ prebookData }) => {
  const taxes = prebookData.rate.taxesNotIncluded || [];
  const freeCancellation = prebookData.cancellation.freeCancellationBefore;

  return (
    <Card className="mt-3 border-border/60 bg-muted/40">
      <CardHeader className="pb-3">
        <CardTitle className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Booking Summary
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 text-sm">
        <div className="flex items-center justify-between text-muted-foreground">
          <span>Room</span>
          <span className="font-medium text-foreground">{prebookData.rate.roomName}</span>
        </div>

        <div className="flex items-center justify-between text-muted-foreground">
          <span>Meal Plan</span>
          <span className="font-medium text-foreground">{prebookData.rate.meal}</span>
        </div>

        <div className="flex items-center justify-between border-t border-border/60 pt-3 text-base font-semibold text-foreground">
          <span>Payment total</span>
          <span>
            {prebookData.rate.currency} {prebookData.rate.amount}
          </span>
        </div>

        {taxes.length > 0 && (
          <div className="rounded-lg border border-border/60 bg-card/60 p-3">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Info className="h-4 w-4" />
              <span>To pay upon arrival (not included in the price):</span>
            </div>
            <div className="space-y-2 text-sm">
              {taxes.map((tax, index) => (
                <div key={`${tax.name}-${index}`} className="flex items-center justify-between">
                  <span className="text-muted-foreground">{tax.name}</span>
                  <span className="font-medium text-foreground">
                    {tax.currency} {tax.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {freeCancellation && (
          <Alert className="border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-50">
            <AlertTitle className="font-semibold">Free cancellation</AlertTitle>
            <AlertDescription className="text-sm">
              Free cancellation until{' '}
              {new Date(freeCancellation).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                timeZoneName: 'shortGeneric',
              })}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};
