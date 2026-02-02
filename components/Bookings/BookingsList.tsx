'use client'

import { useState, useCallback, useEffect, useTransition } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useRouter, usePathname } from '@/i18n/routing'
import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'

import { useBookings } from '../../hooks/useBookings'
import { BookingCard } from './BookingCard'
import { Pagination } from './Pagination'
import { BookingsSearch } from './BookingsSearch'
import { BedDouble, Calendar, CheckCircle2, History, XCircle, Hotel } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

type FilterType = 'all' | 'upcoming' | 'current' | 'past' | 'cancelled'

const TABS = [
  { value: 'all', icon: Calendar },
  { value: 'upcoming', icon: CheckCircle2 },
  { value: 'current', icon: Hotel },
  { value: 'past', icon: History },
  { value: 'cancelled', icon: XCircle },
] as const

export function BookingsList() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const t = useTranslations('bookings.list')
  const [isPending, startTransition] = useTransition()

  // 1. Source of Truth: URL Search Params
  const filter = (searchParams.get('filter') as FilterType) || 'all'
  const page = Number(searchParams.get('page')) || 1
  const searchQuery = searchParams.get('search') || ''

  // 2. Data Fetching (uses keepPreviousData from hook to prevent flicker)
  const { bookings, pagination, summary, loading, isFetching, error, refetch } = useBookings(
    filter,
    page,
    searchQuery
  )

  // 3. Navigation Helpers (URL Updates)
  const updateUrl = useCallback((params: URLSearchParams) => {
    const queryString = params.toString()
    const newPath = queryString ? `${pathname}?${queryString}` : pathname
    
    startTransition(() => {
      router.replace(newPath, { scroll: false })
    })
  }, [pathname, router])

  const handleFilterChange = useCallback((newFilter: FilterType) => {
    const params = new URLSearchParams(searchParams)
    
    // Update filter
    if (newFilter === 'all') params.delete('filter')
    else params.set('filter', newFilter)
    
    // Reset page on filter change
    params.delete('page')
    
    // Keep search query? Usually good UX to keep it, but can clarify requirement.
    // For now, let's keep it.
    
    updateUrl(params)
  }, [searchParams, updateUrl])

  const handlePageChange = useCallback((newPage: number) => {
    const params = new URLSearchParams(searchParams)
    
    if (newPage === 1) params.delete('page')
    else params.set('page', newPage.toString())
    
    updateUrl(params)
  }, [searchParams, updateUrl])

  const handleSearch = useCallback((query: string) => {
    const params = new URLSearchParams(searchParams)
    
    if (!query) params.delete('search')
    else params.set('search', query)
    
    // Reset page on new search
    params.delete('page')
    
    updateUrl(params)
  }, [searchParams, updateUrl])

  // Loading skeleton (Initial load only)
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
          {t('tryAgain')}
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
        className="sticky top-[72px] md:top-4 z-30 space-y-2 md:space-y-4 rounded-2xl bg-background/80 p-3 md:p-4 shadow-sm backdrop-blur-xl border border-border/40"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
             {/* Filter Tabs */}
             <div className="flex shrink-0 p-1 bg-muted/50 rounded-xl overflow-x-auto no-scrollbar">
              {TABS.map(tab => {
                const isActive = filter === tab.value
                const count = summary ? summary[tab.value as keyof typeof summary] : 0
                
                return (
                  <button
                    key={tab.value}
                    onClick={() => handleFilterChange(tab.value as FilterType)}
                    className={cn(
                      'relative flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-300 outline-none focus-visible:ring-2 whitespace-nowrap',
                      isActive ? 'text-foreground' : 'text-muted-foreground md:hover:text-foreground md:hover:bg-white/50 dark:md:hover:bg-white/5'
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
                        {(count > 0 || tab.value !== 'all') && (
                           <Badge variant={isActive ? "secondary" : "outline"} className={cn("px-1.5 py-0 h-5 min-w-[1.25rem] bg-muted", isActive && "bg-muted/80")}>
                              {count ?? 0}
                           </Badge>
                        )}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Search */}
            <div className="flex-1 min-w-[200px]">
                 <BookingsSearch onSearch={handleSearch} defaultValue={searchQuery} />
            </div>
        </div>
      </motion.div>

      {/* Bookings Grid */}
      <AnimatePresence>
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
              {searchQuery ? t('empty.searchTitle') : t(`empty.${filter}Title`, { defaultValue: t('empty.defaultTitle') })}
            </h3>
            <p className="mb-8 max-w-sm text-muted-foreground text-base">
              {searchQuery ? t('empty.searchDescription') : t(`empty.${filter}Description` , { defaultValue: t('empty.defaultDescription') })}
            </p>
            {!searchQuery && (
              <button
                type="button"
                onClick={() => router.push('/')}
                className="group relative overflow-hidden rounded-xl bg-primary px-8 py-3 text-base font-semibold text-primary-foreground shadow-lg transition-transform active:scale-95 hover:shadow-primary/25"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full transition-transform duration-300 md:group-hover:translate-y-0" />
                <span className="relative">{t('empty.explore')}</span>
              </button>
            )}
          </motion.div>
        ) : (
          <div
            className={cn(
              "flex flex-col gap-6 transition-opacity duration-200",
              (isFetching || isPending) && "opacity-60 pointer-events-none"
            )}
          >
             {bookings.map((booking, index) => (
                <motion.div
                  key={booking.bookingReference}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 300, 
                    damping: 24,
                    delay: index * 0.05 // Stagger effect
                  }}
                  className="w-full"
                >
                  <BookingCard booking={booking} onUpdate={refetch} />
                </motion.div>
             ))}
          </div>
        )}
      </AnimatePresence>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="mt-12 flex justify-center">
          <Pagination
            current={pagination.page}
            total={pagination.totalPages}
            onChange={handlePageChange}
          />
        </div>
      )}
    </div>
  )
}
