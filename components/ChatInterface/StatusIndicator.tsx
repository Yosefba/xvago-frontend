'use client'

import React from 'react'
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
  },
  searching: {
    icon: Search,
    defaultMessage: 'Searching...',
    colorClass: 'text-primary',
  },
  analyzing: {
    icon: BarChart3,
    defaultMessage: 'Analyzing results...',
    colorClass: 'text-primary',
  },
  processing: {
    icon: Settings,
    defaultMessage: 'Processing...',
    colorClass: 'text-primary',
  },
}

export function StatusIndicator({ status, message }: StatusIndicatorProps) {
  const config = statusConfig[status]

  if (!config) return null

  const Icon = config.icon
  const displayMessage = message || config.defaultMessage

  return (
    <div>
      <div className="flex items-center gap-3 rounded-lg p-3">
        <div className="relative flex items-center justify-center">
          <Icon className={`h-4 w-4 ${config.colorClass}`} />
        </div>

        <p className="text-muted-foreground text-sm font-medium italic">{displayMessage}</p>
      </div>
    </div>
  )
}
