import { useCallback, useRef } from 'react'
import type { TabId } from '../types'

interface UseSearchWidgetA11yOptions {
  activeTab: TabId | null
  setActiveTab: (tab: TabId | null) => void
  onSearch: () => void
  searchDisabled: boolean
  isRTL: boolean
}

interface TabA11yProps {
  role: 'tab'
  'aria-selected': boolean
  'aria-controls': string
  id: string
  tabIndex: number
}

interface PanelA11yProps {
  role: 'tabpanel'
  id: string
  'aria-labelledby': string
  hidden: boolean
  tabIndex: number
}

const TAB_COUNT = 3

export function useSearchWidgetA11y({
  activeTab,
  setActiveTab,
  onSearch,
  searchDisabled,
  isRTL,
}: UseSearchWidgetA11yOptions) {
  const tabRefs = useRef<(HTMLElement | null)[]>([null, null, null])

  const setTabRef = useCallback(
    (index: number) => (el: HTMLElement | null) => {
      tabRefs.current[index] = el
    },
    []
  )

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown': {
          event.preventDefault()
          const nextTab =
            activeTab === null
              ? 0
              : ((isRTL
                  ? (activeTab - 1 + TAB_COUNT) % TAB_COUNT
                  : (activeTab + 1) % TAB_COUNT) as TabId)
          setActiveTab(nextTab)
          tabRefs.current[nextTab]?.focus()
          break
        }
        case 'ArrowLeft':
        case 'ArrowUp': {
          event.preventDefault()
          const prevTab =
            activeTab === null
              ? 2
              : ((isRTL
                  ? (activeTab + 1) % TAB_COUNT
                  : (activeTab - 1 + TAB_COUNT) % TAB_COUNT) as TabId)
          setActiveTab(prevTab)
          tabRefs.current[prevTab]?.focus()
          break
        }
        case 'Escape': {
          event.preventDefault()
          setActiveTab(null)
          break
        }
        case 'Enter': {
          // Trigger search when on guests tab and search is enabled
          if (activeTab === 2 && !searchDisabled) {
            event.preventDefault()
            onSearch()
          }
          break
        }
        case 'Home': {
          event.preventDefault()
          setActiveTab(0)
          tabRefs.current[0]?.focus()
          break
        }
        case 'End': {
          event.preventDefault()
          setActiveTab(2)
          tabRefs.current[2]?.focus()
          break
        }
      }
    },
    [activeTab, setActiveTab, onSearch, searchDisabled, isRTL]
  )

  const getTabProps = useCallback(
    (index: TabId): TabA11yProps => ({
      role: 'tab',
      'aria-selected': activeTab === index,
      'aria-controls': `search-panel-${index}`,
      id: `search-tab-${index}`,
      tabIndex: activeTab === index ? 0 : -1,
    }),
    [activeTab]
  )

  const getPanelProps = useCallback(
    (index: TabId): PanelA11yProps => ({
      role: 'tabpanel',
      id: `search-panel-${index}`,
      'aria-labelledby': `search-tab-${index}`,
      hidden: activeTab !== index,
      tabIndex: 0,
    }),
    [activeTab]
  )

  return {
    handleKeyDown,
    getTabProps,
    getPanelProps,
    setTabRef,
    tabRefs,
  }
}
