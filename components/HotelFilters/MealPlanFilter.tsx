'use client'

import { memo } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { HotelFilters } from '@/types/searchResultDto'
import { NotoEmoji } from '@/components/ui/NotoEmoji'

interface MealPlanFilterProps {
  filters: HotelFilters
  availableMealPlans: { key: string; label: string }[]
  onFilterChange: (key: keyof HotelFilters, value: string) => void
}

const getMealEmoji = (key: string) => {
  if (key.includes('breakfast')) return '☕'
  if (key.includes('all-inclusive')) return '🥂'
  if (key === 'nomeal') return '🛏️'
  return '🍽️'
}

export const MealPlanFilter = memo(function MealPlanFilter({
  filters,
  availableMealPlans,
  onFilterChange,
}: MealPlanFilterProps) {
  const t = useTranslations('filters')
  const selectedMeals = filters.mealPlans ? filters.mealPlans.split(',').filter(m => m) : []

  const handleMealChange = (meal: string) => {
    const isSelected = selectedMeals.includes(meal)
    let newMeals: string[]

    if (!isSelected) {
      newMeals = [...selectedMeals, meal]
    } else {
      newMeals = selectedMeals.filter(m => m !== meal)
    }

    onFilterChange('mealPlans', newMeals.join(','))
  }

  return (
    <div>
      <h3 className="text-foreground text-md mb-6 font-semibold">{t('mealPlan')}</h3>

      <div className="flex flex-wrap gap-2">
        {availableMealPlans.map(item => {
          const isSelected = selectedMeals.includes(item.key)
          const emoji = getMealEmoji(item.key)

          return (
            <button
              key={item.key}
              onClick={() => handleMealChange(item.key)}
              className={cn(
                'focus-visible:ring-ring flex aspect-square h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border p-3 text-center text-xs font-medium transition-all duration-200 ease-in-out outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]',
                isSelected
                  ? 'border-foreground/80 bg-secondary text-foreground border-2'
                  : 'border-input bg-background text-foreground hover:bg-accent/50 hover:text-foreground'
              )}
            >
              <NotoEmoji emoji={emoji} size={32} />
              <span className="leading-tight">{item.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
})
