'use client'

import { ExploreLocationPicker } from '@/components/explore/ExploreLocationPicker'
import { ChatPopularDestinationsPanel } from '@/components/ChatView/ChatPopularDestinationsPanel'
import { useExploreScope } from '@/hooks/useExploreScope'

interface CompanionExplorePanelProps {
  onDestinationSelected?: () => void
  openSearchDialogOnSelect?: boolean
  showHeader?: boolean
}

export function CompanionExplorePanel({
  onDestinationSelected,
  openSearchDialogOnSelect = false,
  showHeader = true,
}: CompanionExplorePanelProps) {
  const { scope, label, setScopeFromLocation } = useExploreScope()

  return (
    <div className="flex min-h-full flex-col">
      {showHeader ? (
        <div className="border-border/60 border-b px-4 pt-6 pb-4 lg:px-6">
          <ExploreLocationPicker
            label={label}
            size="compact"
            onSelect={location => {
              setScopeFromLocation(location)
            }}
          />
        </div>
      ) : null}
      <ChatPopularDestinationsPanel
        countryCode={scope?.country}
        onDestinationSelected={onDestinationSelected}
        openSearchDialogOnSelect={openSearchDialogOnSelect}
      />
    </div>
  )
}
