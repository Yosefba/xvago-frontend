'use client'

import { useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useRouter } from '@/i18n/routing'
import { useTranslations } from 'next-intl'

import { useBookings } from '../../hooks/useBookings'
import { BookingCard } from './BookingCard'
import { Pagination } from './Pagination'
import { BookingsSearch } from './BookingsSearch'
import { BedDouble, Calendar, CheckCircle2, History, Search } from 'lucide-react'
import { cn } from '@/lib/utils'

type FilterType = 'all' | 'upcoming' | 'past'

const TABS = [
  { value: 'all', icon: Calendar },
  { value: 'upcoming', icon: CheckCircle2 },
  { value: 'past', icon: History },
] as const

export function BookingsList() {
  const router = useRouter()
  const t = useTranslations('bookings.list')
  const [filter, setFilter] = useState<FilterType>('all')
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const { bookings, pagination, loading, error, refetch } = useBookings(
    filter === 'past' ? 'past' : filter === 'upcoming' ? 'upcoming' : 'all',
    page,
    searchQuery
  )

  const handleFilterChange = useCallback((newValue: FilterType) => {
    setFilter(newValue)
    setPage(1)
  }, [])

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query)
    setPage(1)
  }, [])

  // Loading skeleton
  if (loading && bookings.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4">
           <div className="h-12 w-full sm:w-1/3 bg-muted/50 animate-pulse rounded-xl" />
           <div className="h-12 w-full sm:w-2/3 bg-muted/50 animate-pulse rounded-xl" />
        </div>
        <div className="flex flex-col gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-muted/30 h-[220px] w-full animate-pulse rounded-3xl border border-border/40" />
          ))}
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="flex min-h-[400px] flex-col items-center justify-center rounded-3xl border border-destructive/20 bg-destructive/5 p-8 text-center"
      >
        <div className="mb-4 rounded-full bg-destructive/10 p-4 text-destructive">
          <BedDouble className="h-8 w-8" />
        </div>
        <h3 className="mb-2 text-xl font-bold text-foreground">{t('errorTitle')}</h3>
        <p className="text-muted-foreground max-w-md">{error}</p>
        <button 
           onClick={() => refetch()}
           className="mt-6 rounded-xl bg-destructive/10 px-6 py-2.5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/20"
        >
          Try Again
        </button>
      </motion.div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Controls Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "circOut" }}
        className="sticky top-4 z-30 space-y-4 rounded-2xl bg-background/80 p-4 shadow-sm backdrop-blur-xl border border-border/40"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
            {/* Search */}
            <div className="flex-1">
                 <BookingsSearch onSearch={handleSearch} />
            </div>

             {/* Filter Tabs */}
            <div className="flex shrink-0 p-1 bg-muted/50 rounded-xl overflow-hidden">
              {TABS.map(tab => {
                const isActive = filter === tab.value
                return (
                  <button
                    key={tab.value}
                    onClick={() => handleFilterChange(tab.value)}
                    className={cn(
                      'relative flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-300 outline-none focus-visible:ring-2',
                      isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-white/50 dark:hover:bg-white/5'
                    )}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeFilter"
                        className="absolute inset-0 rounded-lg bg-background shadow-sm border border-border/20"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                        <tab.icon className="h-4 w-4" />
                        {t(`tabs.${tab.value}`)}
                    </span>
                  </button>
                )
              })}
            </div>
        </div>
      </motion.div>

      {/* Bookings Grid */}
      <AnimatePresence mode="wait">
        {bookings.length === 0 ? (
          <motion.div
            key="empty-state"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="mb-6 rounded-full bg-gradient-to-b from-primary/10 to-transparent p-8 ring-1 ring-primary/20">
               <BedDouble className="h-12 w-12 text-primary" />
            </div>
            <h3 className="mb-2 text-2xl font-bold text-foreground">
              {searchQuery ? t('empty.searchTitle') : t('empty.defaultTitle')}
            </h3>
            <p className="mb-8 max-w-sm text-muted-foreground text-base">
              {searchQuery ? t('empty.searchDescription') : t('empty.defaultDescription')}
            </p>
            {!searchQuery && (
              <button
                type="button"
                onClick={() => router.push('/')}
                className="group relative overflow-hidden rounded-xl bg-primary px-8 py-3 text-base font-semibold text-primary-foreground shadow-lg transition-transform active:scale-95 hover:shadow-primary/25"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full transition-transform duration-300 group-hover:translate-y-0" />
                <span className="relative">{t('empty.explore')}</span>
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div
            key={`bookings-${filter}-${page}`}
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={{
                visible: { transition: { staggerChildren: 0.05 } },
            }}
            className="flex flex-col gap-6"
          >
             {bookings.map((booking) => (
                <motion.div
                  key={booking.bookingReference}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: { opacity: 1, y: 0 }
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  className="w-full"
                >
                  <BookingCard booking={booking} onUpdate={refetch} />
                </motion.div>
             ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="mt-12 flex justify-center">
          <Pagination
            current={pagination.page}
            total={pagination.totalPages}
            onChange={setPage}
          />
        </div>
      )}
    </div>
  )
}
