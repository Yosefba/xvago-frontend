import { create } from 'zustand'

interface UserSettingsDialogState {
  open: boolean
  openDialog: () => void
  closeDialog: () => void
}

export const useUserSettingsDialogStore = create<UserSettingsDialogState>(set => ({
  open: false,
  openDialog: () => set({ open: true }),
  closeDialog: () => set({ open: false }),
}))
