let userSettingsDialogPromise: Promise<typeof import('./UserSettingsDialog')> | null = null

export const loadUserSettingsDialog = () => {
  userSettingsDialogPromise ??= import('./UserSettingsDialog')
  return userSettingsDialogPromise
}
