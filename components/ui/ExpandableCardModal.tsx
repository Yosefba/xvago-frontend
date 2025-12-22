'use client'

import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'
import { XIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { VisuallyHidden } from '@/components/ui/visually-hidden'

export interface ExpandableCardModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Used for accessible name. If you render your own visible title, pass it via `children` and keep this for SR-only. */
  title: string
  /** Optional accessible description (SR-only by default). */
  description?: string
  /** Optional layoutId to enable shared layout animation for the modal container. */
  layoutId?: string
  /** Rendered inside the modal. */
  children: React.ReactNode
  /** Max width for the modal card. */
  maxWidthClassName?: string
  /** Extra className for the card container. */
  className?: string
}

export function ExpandableCardModal({
  open,
  onOpenChange,
  title,
  description,
  layoutId,
  children,
  maxWidthClassName = 'max-w-[720px]',
  className,
}: ExpandableCardModalProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild>
              <motion.div
                key="expandable-card-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px]"
              />
            </DialogPrimitive.Overlay>

            <DialogPrimitive.Content asChild>
              <motion.div
                key="expandable-card-content"
                initial={{ opacity: 0, scale: 0.985, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.985, y: 8 }}
                transition={{ duration: 0.18, ease: [0.22, 0.61, 0.36, 1] }}
                className="fixed inset-0 z-50 grid place-items-center p-4"
              >
                <motion.div
                  layoutId={layoutId}
                  className={cn(
                    'bg-background text-foreground relative w-full overflow-hidden rounded-2xl border shadow-xl',
                    'max-h-[calc(100dvh-2rem)]',
                    maxWidthClassName,
                    className
                  )}
                >
                  {/* Accessible name/description (SR-only by default) */}
                  <VisuallyHidden>
                    <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
                    {description ? (
                      <DialogPrimitive.Description>{description}</DialogPrimitive.Description>
                    ) : null}
                  </VisuallyHidden>

                  <DialogPrimitive.Close asChild>
                    <button
                      type="button"
                      className={cn(
                        'focus-visible:ring-ring absolute top-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full',
                        'bg-background/80 text-foreground border shadow-sm backdrop-blur-sm',
                        'hover:bg-background',
                        'focus-visible:ring-2 focus-visible:outline-none'
                      )}
                      aria-label="Close"
                    >
                      <XIcon className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </DialogPrimitive.Close>

                  <div className="max-h-[calc(100dvh-2rem)] overflow-auto">{children}</div>
                </motion.div>
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  )
}
