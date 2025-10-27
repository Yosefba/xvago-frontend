import { useEffect, useRef } from 'react';

interface UseScrollRestorationOptions {
  /**
   * Unique key to identify the scroll position in sessionStorage
   */
  scrollKey: string;

  /**
   * Reference to the container element that needs scroll restoration
   */
  containerRef: React.RefObject<HTMLElement | null>;

  /**
   * Whether the data has finished loading (scroll will only restore when true)
   */
  isDataLoaded: boolean;

  /**
   * Whether data is currently loading (scroll won't restore while true)
   */
  isLoading: boolean;

  /**
   * CSS selector for the scrollable parent element (e.g., '.scrollable')
   * If not provided, will use the containerRef element itself
   */
  scrollableParentSelector?: string;
}

interface UseScrollRestorationReturn {
  /**
   * Call this function before navigating away to save the current scroll position
   */
  saveCurrentPosition: () => void;
}

/**
 * Custom hook for managing scroll position restoration in dialog components.
 *
 * This hook saves scroll position to sessionStorage as the user scrolls,
 * and automatically restores it when the component remounts (e.g., when
 * navigating back from a payment form).
 *
 * @example
 * ```tsx
 * const containerRef = useRef<HTMLDivElement>(null);
 * const { saveCurrentPosition } = useScrollRestoration({
 *   scrollKey: `hotel-${hotelId}`,
 *   containerRef,
 *   isDataLoaded: !!hotel,
 *   isLoading: loading,
 *   scrollableParentSelector: '.scrollable'
 * });
 *
 * // Save before navigating
 * const handleNavigate = () => {
 *   saveCurrentPosition();
 *   navigate('/payment');
 * };
 * ```
 */
export const useScrollRestoration = ({
  scrollKey,
  containerRef,
  isDataLoaded,
  isLoading,
  scrollableParentSelector,
}: UseScrollRestorationOptions): UseScrollRestorationReturn => {
  const scrollPositionRestored = useRef(false);

  // Helper function to get the scrollable element
  const getScrollableElement = (): HTMLElement | null => {
    if (!containerRef.current) return null;

    if (scrollableParentSelector) {
      return containerRef.current.closest(scrollableParentSelector) as HTMLElement;
    }

    return containerRef.current;
  };

  // Helper function to get scroll storage key
  const getStorageKey = () => `scroll-position-${scrollKey}`;

  // Helper function to save scroll position
  const saveScrollPosition = (position: number) => {
    try {
      sessionStorage.setItem(getStorageKey(), position.toString());
    } catch (error) {
      console.warn('[ScrollRestoration] Failed to save scroll position:', error);
    }
  };

  // Helper function to get saved scroll position
  const getSavedScrollPosition = (): number => {
    try {
      const saved = sessionStorage.getItem(getStorageKey());
      return saved ? parseInt(saved, 10) : 0;
    } catch (error) {
      console.warn('[ScrollRestoration] Failed to get saved scroll position:', error);
      return 0;
    }
  };

  // Public function to save current scroll position
  const saveCurrentPosition = () => {
    const scrollElement = getScrollableElement();
    if (scrollElement) {
      saveScrollPosition(scrollElement.scrollTop);
    }
  };

  // Save scroll position continuously while scrolling
  useEffect(() => {
    const scrollElement = getScrollableElement();
    if (!scrollElement) return;

    const handleScroll = () => {
      saveScrollPosition(scrollElement.scrollTop);
    };

    scrollElement.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      scrollElement.removeEventListener('scroll', handleScroll);
    };
  }, [scrollKey]);

  // Restore scroll position on mount (when coming back)
  useEffect(() => {
    if (scrollPositionRestored.current || !isDataLoaded || isLoading) {
      return;
    }

    const savedPosition = getSavedScrollPosition();
    console.log(`[ScrollRestoration] Attempting to restore position: ${savedPosition} for key: ${scrollKey}`);

    if (savedPosition > 0) {
      const scrollElement = getScrollableElement();
      if (scrollElement) {
        requestAnimationFrame(() => {
          scrollElement.scrollTop = savedPosition;
          scrollPositionRestored.current = true;
          console.log(`[ScrollRestoration] Restored position to: ${savedPosition}, actual: ${scrollElement.scrollTop}`);
        });
      }
    } else {
      scrollPositionRestored.current = true;
    }
  }, [isDataLoaded, isLoading]);

  // Reset restoration flag when scroll key changes
  useEffect(() => {
    scrollPositionRestored.current = false;
  }, [scrollKey]);

  return {
    saveCurrentPosition,
  };
};
