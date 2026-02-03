import { create } from 'zustand'
import { ReactNode } from 'react'

interface TopBarState {
  customAction: ReactNode | null
  setCustomAction: (action: ReactNode | null) => void
}

export const useTopBarStore = create<TopBarState>(set => ({
  customAction: null,
  setCustomAction: action => set({ customAction: action }),
}))
