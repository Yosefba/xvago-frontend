'use client'

import { useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'

import { useBookings } from '../../hooks/useBookings'
import { BookingCard } from './BookingCard'
import { Pagination } from './Pagination'
import { BookingsSearch } from './BookingsSearch'
import { BedDouble } from 'lucide-react'

type FilterType = 'all' | 'upcoming' | 'past'

const TABS: { value: FilterType }[] = [{ value: 'all' }, { value: 'upcoming' }, { value: 'past' }]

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
      <div className="text-foreground space-y-3 text-base leading-relaxed">
        <div className="bg-muted h-[50px] w-full animate-pulse rounded-xl" />
        <div className="bg-muted h-14 w-full animate-pulse rounded-2xl" />
        <div className="space-y-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-muted h-[200px] w-full animate-pulse rounded-xl" />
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
      >
        <div className="border-destructive/30 bg-destructive/10 text-destructive-foreground rounded-2xl border px-4 py-3 text-sm">
          <div className="text-base font-semibold">{t('errorTitle')}</div>
          <div className="text-muted-foreground mt-1">{error}</div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="text-foreground text-base leading-relaxed">
      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
      >
        <div className="mb-3">
          <BookingsSearch onSearch={handleSearch} />
        </div>
      </motion.div>

      {/* Filter Tabs - Horizontal Scrollable on Mobile */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
      >
        <div className="mb-4 flex gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-3 [&::-webkit-scrollbar]:hidden">
          {TABS.map(tab => {
            const isActive = filter === tab.value
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => handleFilterChange(tab.value)}
                className={[
                  'min-w-fit rounded-lg border px-3 py-2 text-sm font-medium whitespace-nowrap transition sm:px-4',
                  isActive
                    ? 'bg-primary text-primary-foreground border-transparent shadow-sm'
                    : 'border-border text-foreground hover:bg-muted bg-transparent',
                ].join(' ')}
              >
                {t(`tabs.${tab.value}`)}
              </button>
            )
          })}
        </div>
      </motion.div>

      {/* Bookings List */}
      <AnimatePresence mode="wait">
        {bookings.length === 0 ? (
          <motion.div
            key="empty-state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="border-border bg-card rounded-2xl border px-4 py-10 text-center shadow-sm md:py-14">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  duration: 0.4,
                  delay: 0.1,
                  ease: [0.34, 1.56, 0.64, 1],
                }}
              >
                <div className="bg-muted mx-auto mb-3 inline-flex rounded-full p-3">
                  <BedDouble className="text-muted-foreground h-10 w-10" />
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
              >
                <div className="mb-1 text-lg font-semibold">
                  {searchQuery ? t('empty.searchTitle') : t('empty.defaultTitle')}
                </div>
                <p className="text-muted-foreground mx-auto mb-4 max-w-xl text-sm">
                  {searchQuery ? t('empty.searchDescription') : t('empty.defaultDescription')}
                </p>
                {!searchQuery && (
                  <button
                    type="button"
                    onClick={() => router.push('/')}
                    className="bg-primary text-primary-foreground rounded-xl px-6 py-2.5 text-base font-semibold shadow-sm transition hover:-translate-y-[2px] hover:shadow-md active:translate-y-0"
                  >
                    {t('empty.explore')}
                  </button>
                )}
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`bookings-${filter}-${page}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="space-y-3">
              {bookings.map((booking, index) => (
                <motion.div
                  key={booking.bookingReference}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: index * 0.05,
                    ease: [0.34, 1.56, 0.64, 1],
                  }}
                >
                  <BookingCard booking={booking} onUpdate={refetch} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <div className="mt-4">
            <Pagination
              current={pagination.page}
              total={pagination.totalPages}
              onChange={setPage}
            />
          </div>
        </motion.div>
      )}
    </div>
  )
}
