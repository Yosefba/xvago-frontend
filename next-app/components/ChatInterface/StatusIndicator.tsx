'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Search, BarChart3, Settings } from 'lucide-react';

interface StatusIndicatorProps {
  status: 'thinking' | 'searching' | 'analyzing' | 'processing';
  message?: string;
}

const statusConfig = {
  thinking: {
    icon: Brain,
    defaultMessage: 'Thinking...',
    colorClass: 'text-blue-600',
    spinnerClass: 'border-blue-600',
  },
  searching: {
    icon: Search,
    defaultMessage: 'Searching...',
    colorClass: 'text-green-600',
    spinnerClass: 'border-green-600',
  },
  analyzing: {
    icon: BarChart3,
    defaultMessage: 'Analyzing results...',
    colorClass: 'text-orange-600',
    spinnerClass: 'border-orange-600',
  },
  processing: {
    icon: Settings,
    defaultMessage: 'Processing...',
    colorClass: 'text-purple-600',
    spinnerClass: 'border-purple-600',
  },
};

export function StatusIndicator({ status, message }: StatusIndicatorProps) {
  const config = statusConfig[status];

  if (!config) return null;

  const Icon = config.icon;
  const displayMessage = message || config.defaultMessage;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
      <div className="flex items-center gap-3 p-3 rounded-lg bg-card">
        <div className="relative flex items-center justify-center">
          {/* Spinner */}
          <div className={`absolute w-6 h-6 border-2 border-t-transparent rounded-full animate-spin ${config.spinnerClass}`} />
          <Icon className={`w-4 h-4 ${config.colorClass}`} />
        </div>

        {/* Text with radiate animation */}
        <motion.p
          className="text-sm font-medium text-muted-foreground italic"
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
  );
}
