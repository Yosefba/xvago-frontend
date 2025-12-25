'use client'

import React, { useState } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { ChevronDown, ChevronUp } from 'lucide-react'

interface DescriptionItem {
  title: string
  paragraphs: string[]
}

interface HotelDescriptionProps {
  description?: DescriptionItem[]
}

// Strip all HTML tags and markdown formatting
const stripFormatting = (text: string): string => {
  return (
    text
      // Remove HTML tags
      .replace(/<[^>]*>/g, '')
      // Remove markdown bold/italic
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/_([^_]+)_/g, '$1')
      // Clean up extra whitespace
      .replace(/\s+/g, ' ')
      .trim()
  )
}

const HotelDescription: React.FC<HotelDescriptionProps> = ({ description }) => {
  const t = useTranslations('hotel.description')
  const [isExpanded, setIsExpanded] = useState(false)

  if (!description || description.length === 0) {
    return null
  }

  // Determine if content is long enough to warrant collapsing
  const isLongContent = description.length > 1 || (description[0]?.paragraphs?.length ?? 0) > 3

  return (
    <section className="bg-card text-card-foreground flex h-full flex-col rounded-[60px] border p-8">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="space-y-1">
          <p className="text-foreground text-lg font-semibold tracking-tight">{t('title')}</p>
        </div>
      </div>

      <div className="relative flex-1 pt-2">
        <div
          className={cn(
            'relative space-y-8 overflow-hidden transition-all duration-500 ease-in-out',
            !isExpanded && isLongContent ? 'max-h-[280px]' : 'max-h-[2000px]'
          )}
        >
          {description.map((item, index) => (
            <div key={index} className="space-y-3">
              {item.title && (
                <h3 className="text-foreground text-md font-semibold tracking-tight">
                  {stripFormatting(item.title)}
                </h3>
              )}
              <div className="text-foreground/90 space-y-4 leading-relaxed">
                {item.paragraphs.map((p, pIndex) => (
                  <p key={pIndex} className="text-[15px] sm:text-base">
                    {stripFormatting(p)}
                  </p>
                ))}
              </div>
            </div>
          ))}

          {/* Gradient overlay when collapsed */}
          {!isExpanded && isLongContent && (
            <div className="from-card via-card/80 pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t to-transparent" />
          )}
        </div>

        {isLongContent && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-primary hover:bg-primary/10 focus-visible:ring-ring inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-6 py-2 text-sm font-medium transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
            >
              {isExpanded ? (
                <>
                  {t('readLess')} <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  {t('readMore')} <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default HotelDescription
