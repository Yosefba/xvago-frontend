'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

import { BookingsList } from '../../../../components/Bookings/BookingsList'
import { ScrollArea } from '@/components/ui/scroll-area'

export default function MyBookingsPage() {
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Use setTimeout to avoid setState during render
    const timer = setTimeout(() => setIsLoaded(true), 0)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return () => clearTimeout(timer)
  }, [])

  if (!isLoaded) {
    return null
  }

  return (
    <div className="text-foreground flex h-full flex-col overflow-hidden text-base leading-relaxed">
      <ScrollArea className="flex-1 overflow-auto">
        <div className="w-full">
          <div className="mx-auto my-8 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <div className="mb-6">
                <h1 className="text-foreground mb-1 text-[1.75rem] leading-tight font-bold md:text-[2rem]">
                  My Bookings
                </h1>
                <p className="text-muted-foreground text-[0.9375rem]">
                  Manage your hotel reservations
                </p>
              </div>
            </motion.div>

            {/* Main Content */}
            <BookingsList />
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}
