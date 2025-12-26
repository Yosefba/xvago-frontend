/**
 * Sidebar exports
 *
 * The main sidebar implementation has moved to:
 * - AppSidebar.tsx - Desktop sidebar using shadcn primitives
 * - MobileSidebarDrawer.tsx - Mobile drawer
 * - DrawerContent.tsx - Shared content for mobile drawer
 */

// Re-export components for backwards compatibility
export { DrawerContent } from './DrawerContent'
export { DrawerContent as default } from './DrawerContent'
export { AppSidebar } from './AppSidebar'
export { MobileSidebarDrawer } from './MobileSidebarDrawer'
export { TopBar } from './TopBar'
