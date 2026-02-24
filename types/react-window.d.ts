// Type declarations for react-window
import type { ComponentType } from 'react'

declare module 'react-window' {
  export const FixedSizeList: ComponentType<Record<string, unknown>>
  export const VariableSizeList: ComponentType<Record<string, unknown>>
  export const FixedSizeGrid: ComponentType<Record<string, unknown>>
  export const VariableSizeGrid: ComponentType<Record<string, unknown>>
}
