'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Brain, Search, BarChart3, Settings } from 'lucide-react'

interface StatusIndicatorProps {
  status: 'thinking' | 'searching' | 'analyzing' | 'processing'
  message?: string
}

const statusConfig = {
  thinking: {
    icon: Brain,
    defaultMessage: 'Thinking...',
    colorClass: 'text-primary',
    spinnerClass: 'border-primary',
  },
  searching: {
    icon: Search,
    defaultMessage: 'Searching...',
    colorClass: 'text-primary',
    spinnerClass: 'border-primary',
  },
  analyzing: {
    icon: BarChart3,
    defaultMessage: 'Analyzing results...',
    colorClass: 'text-primary',
    spinnerClass: 'border-primary',
  },
  processing: {
    icon: Settings,
    defaultMessage: 'Processing...',
    colorClass: 'text-primary',
    spinnerClass: 'border-primary',
  },
}

export function StatusIndicator({ status, message }: StatusIndicatorProps) {
  const config = statusConfig[status]

  if (!config) return null

  const Icon = config.icon
  const displayMessage = message || config.defaultMessage

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-center gap-3 rounded-lg p-3">
        <div className="relative flex items-center justify-center">
          {/* Spinner */}
          <div
            className={`absolute h-6 w-6 animate-spin rounded-full border-2 border-t-transparent ${config.spinnerClass}`}
          />
          <Icon className={`h-4 w-4 ${config.colorClass}`} />
        </div>

        {/* Text with radiate animation */}
        <motion.p
          className="text-muted-foreground text-sm font-medium italic"
          animate={{
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {displayMessage}
        </motion.p>
      </div>
    </motion.div>
  )
}
