import { useUserSettingsDialogStore } from '@/stores/userSettingsDialogStore'
import { loadUserSettingsDialog } from './userSettingsDialogLoader'

export const prefetchUserSettingsDialog = () => {
  if (typeof window === 'undefined') {
    return
  }

  void loadUserSettingsDialog()
}

export const openUserSettingsDialog = () => {
  prefetchUserSettingsDialog()
  useUserSettingsDialogStore.getState().openDialog()
}
