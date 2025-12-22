'use client'

import { memo } from 'react'
import { useTranslations } from 'next-intl'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { HotelFilters } from '@/types/searchResultDto'
import { CheckedState } from '@radix-ui/react-checkbox'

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

  const handleMealChange = (meal: string, checked: CheckedState) => {
    let newMeals: string[]

    if (checked) {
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
      <h3 className="text-foreground mb-6 text-sm font-semibold">{t('mealPlan')}</h3>

      <div className="space-y-2">
        {availableMealPlans.map(meal => (
          <div key={meal} className="flex items-center space-x-2">
            <Checkbox
              id={meal}
              checked={selectedMeals.includes(meal)}
              onCheckedChange={checked => handleMealChange(meal, checked)}
            />
            <Label htmlFor={meal} className="text-foreground cursor-pointer text-sm font-normal">
              {formatMealName(meal)}
            </Label>
          </div>
        ))}
      </div>
    </div>
  )
})
