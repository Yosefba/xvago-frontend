import { useState, useEffect } from 'react';

const SIDEBAR_STATE_KEY = 'sidebar-expanded';

/**
 * Custom hook to persist sidebar state across page navigation using localStorage
 */
export function useSidebarState(defaultExpanded: boolean = false) {
  // Start with default value to avoid hydration mismatch
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);
  const [isMounted, setIsMounted] = useState(false);

  // Only read from localStorage after component mounts (client-side)
  useEffect(() => {
    setIsMounted(true);
    try {
      const stored = localStorage.getItem(SIDEBAR_STATE_KEY);
      if (stored !== null) {
        setIsExpanded(JSON.parse(stored));
      }
    } catch {
      // Ignore errors, use default
    }
  }, []);

  // Save to localStorage when state changes (only after mount)
  useEffect(() => {
    if (isMounted) {
      try {
        localStorage.setItem(SIDEBAR_STATE_KEY, JSON.stringify(isExpanded));
      } catch (error) {
        console.error('Failed to save sidebar state:', error);
      }
    }
  }, [isExpanded, isMounted]);

  return [isExpanded, setIsExpanded] as const;
}
