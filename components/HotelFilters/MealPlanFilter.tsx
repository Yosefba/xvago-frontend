'use client'

import { memo } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { HotelFilters } from '@/types/searchResultDto'

interface MealPlanFilterProps {
  filters: HotelFilters
  availableMealPlans: string[]
  onFilterChange: (key: keyof HotelFilters, value: string) => void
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

  const formatMealName = (meal: string) => {
    return meal.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
  }

  return (
    <div>
      <h3 className="text-foreground text-md mb-6 font-semibold">{t('mealPlan')}</h3>

      <div className="flex flex-wrap gap-2">
        {availableMealPlans.map(meal => {
          const isSelected = selectedMeals.includes(meal)
          return (
            <button
              key={meal}
              onClick={() => handleMealChange(meal)}
              className={cn(
                'focus-visible:ring-ring flex h-11 cursor-pointer items-center justify-center rounded-full border px-4 text-sm font-medium transition-all duration-200 ease-in-out outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]',
                isSelected
                  ? 'border-foreground/80 bg-secondary text-foreground border-2 px-[15px]'
                  : 'border-input bg-background text-muted-foreground hover:bg-accent/50 hover:text-foreground'
              )}
            >
              {formatMealName(meal)}
            </button>
          )
        })}
      </div>
    </div>
  )
})
