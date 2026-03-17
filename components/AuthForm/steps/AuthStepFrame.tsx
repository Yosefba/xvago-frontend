'use client'

import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface AuthStepFrameProps {
  step: 1 | 2 | 3
  title: string
  description: ReactNode
  stepLabel: string
  progressLabel: string
  headerBadge?: ReactNode
  contextBadge?: ReactNode
  className?: string
  children: ReactNode
}

const TOTAL_STEPS = 3

export function AuthStepFrame({
  step,
  title,
  description,
  stepLabel,
  progressLabel,
  headerBadge,
  contextBadge,
  className,
  children,
}: AuthStepFrameProps) {
  const progressPercent = (step / TOTAL_STEPS) * 100

  return (
    <section className={cn('w-full space-y-5', className)} aria-label={stepLabel}>
      <header className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-foreground text-[1.68rem] leading-none font-semibold tracking-tight">
            Xvago
          </p>
          {headerBadge}
        </div>

        <div
          className="bg-muted h-1.5 overflow-hidden rounded-full"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={TOTAL_STEPS}
          aria-valuenow={step}
          aria-label={progressLabel}
        >
          <div
            className="bg-primary h-full rounded-full transition-[width] duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="space-y-2">
          <h2 className="text-foreground text-[2rem] leading-[1.05] font-semibold tracking-[-0.02em]">
            {title}
          </h2>
          <p className="text-muted-foreground text-base leading-relaxed">{description}</p>
        </div>

        {contextBadge}
      </header>

      {children}
    </section>
  )
}
