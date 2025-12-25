'use client'

import React, { useState } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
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
            <div className="from-background pointer-events-none absolute right-0 bottom-0 left-0 h-32 bg-linear-to-t to-transparent" />
          )}
        </div>

        {isLongContent && (
          <div className="mt-4 flex justify-start">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-primary hover:text-primary/80 h-auto px-0 font-medium hover:bg-transparent"
            >
              {isExpanded ? (
                <span className="flex items-center gap-1">
                  {t('readLess')} <ChevronUp className="h-4 w-4" />
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  {t('readMore')} <ChevronDown className="h-4 w-4" />
                </span>
              )}
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}

export default HotelDescription
