import { useState, useEffect } from 'react';

const SIDEBAR_STATE_KEY = 'sidebar-expanded';

/**
 * Custom hook to persist sidebar state across page navigation using localStorage
 */
export function useSidebarState(defaultExpanded: boolean = false) {
  const [isExpanded, setIsExpanded] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(SIDEBAR_STATE_KEY);
      return stored !== null ? JSON.parse(stored) : defaultExpanded;
    } catch {
      return defaultExpanded;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STATE_KEY, JSON.stringify(isExpanded));
    } catch (error) {
      console.error('Failed to save sidebar state:', error);
    }
  }, [isExpanded]);

  return [isExpanded, setIsExpanded] as const;
}
