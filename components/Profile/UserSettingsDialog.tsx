'use client'

import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Settings, User, X } from 'lucide-react'
import { GeneralTab } from './GeneralTab'
import { useAuth } from '@/contexts/authContext'
import { ProfileFormData, ProfileTab } from './ProfileTab'
import { useTranslations } from 'next-intl'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Drawer, DrawerContent, DrawerTitle, DrawerClose } from '@/components/ui/drawer'
import { Separator } from '@/components/ui/separator'
import { Link } from '@/i18n/routing'

interface UserSettingsDialogProps {
  open: boolean
  onClose: () => void
}

type TabValue = 'general' | 'profile'

interface TabConfig {
  value: TabValue
  label: string
  icon: React.ReactElement
}

interface ProfileTabProps {
  register: ReturnType<typeof useForm<ProfileFormData>>['register']
  errors: ReturnType<typeof useForm<ProfileFormData>>['formState']['errors']
  loading: boolean
  error: string | null
  success: boolean
  onClearError: () => void
  isDirty: boolean
}

interface MobileViewProps {
  open: boolean
  onClose: () => void
  onSubmit: (e: React.FormEvent) => void
  currentTab: TabValue
  onTabChange: (value: TabValue) => void
  profileProps: ProfileTabProps
  tabs: TabConfig[]
  showGuestSignIn: boolean
  onGuestSignIn: () => void
}

const MobileView: React.FC<MobileViewProps> = ({
  open,
  onClose,
  onSubmit,
  currentTab,
  onTabChange,
  profileProps,
  tabs,
  showGuestSignIn,
  onGuestSignIn,
}) => {
  const t = useTranslations()

  const handleDrawerClose = (isOpen: boolean) => {
    if (!isOpen && !profileProps.loading) {
      onClose()
    }
  }

  const currentTabLabel = tabs.find(tab => tab.value === currentTab)?.label || ''

  return (
    <Drawer
      open={open}
      onOpenChange={handleDrawerClose}
      dismissible={!profileProps.loading}
      modal={true}
    >
      <DrawerContent className="text-foreground bg-background z-50 flex h-[80dvh] max-h-[90dvh] flex-col rounded-t-3xl! text-base leading-relaxed outline-none">
        <div className="flex shrink-0 items-center justify-between px-4 py-3">
          <DrawerTitle className="text-foreground text-lg font-semibold">
            {t('settings.title')}
          </DrawerTitle>
          <DrawerClose asChild>
            <Button
              variant="ghost"
              size="icon"
              disabled={profileProps.loading}
              className="h-8 w-8 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
          </DrawerClose>
        </div>

        {showGuestSignIn && (
          <div className="bg-muted/50 mx-4 mb-4 rounded-2xl p-4">
            <p className="text-foreground mb-3 text-sm leading-5">
              {t('settings.guestSignInPrompt')}
            </p>
            <Button type="button" onClick={onGuestSignIn} className="h-9 w-full text-sm">
              {t('auth.signIn')}
            </Button>
          </div>
        )}

        {!showGuestSignIn && (
          <div className="mb-4 shrink-0 px-4">
            <Tabs
              value={currentTab}
              onValueChange={value => onTabChange(value as TabValue)}
              className="w-full"
            >
              <TabsList className="bg-muted/50 flex h-11 w-full rounded-xl p-1">
                {tabs.map(tab => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="data-[state=active]:bg-background dark:data-[state=active]:bg-muted data-[state=active]:text-primary h-full flex-1 gap-2 rounded-lg transition-all"
                  >
                    {tab.icon}
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        )}

        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto overscroll-contain">
            <div className="px-4 pb-4">
              <h2 className="mb-4 text-lg font-semibold">{currentTabLabel}</h2>
              {currentTab === 'general' && (
                <GeneralTab showGuestSignIn={false} onGuestSignIn={onGuestSignIn} />
              )}
              {currentTab === 'profile' && <ProfileTab {...profileProps} />}
              {currentTab === 'general' && (
                <div className="mt-6 text-center">
                  <Separator className="mb-3" />
                  <Link
                    href="/legal/privacy-policy"
                    className="text-muted-foreground hover:text-foreground text-sm underline underline-offset-4"
                    onClick={onClose}
                  >
                    {t('settings.privacyPolicy')}
                  </Link>
                </div>
              )}
            </div>
          </div>

          {currentTab === 'profile' && (
            <div className="border-border bg-background shrink-0 border-t p-4 pb-[max(env(safe-area-inset-bottom),16px)]">
              <div className="flex w-full gap-2">
                <Button
                  variant="outline"
                  onClick={onClose}
                  disabled={profileProps.loading}
                  size="lg"
                  className="flex-1 rounded-xl"
                  type="button"
                >
                  {t('settings.cancel')}
                </Button>
                <Button
                  type="submit"
                  variant="default"
                  disabled={profileProps.loading || !profileProps.isDirty || profileProps.success}
                  size="lg"
                  className="flex-1 rounded-xl"
                >
                  {profileProps.loading ? (
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  ) : (
                    t('settings.saveChanges')
                  )}
                </Button>
              </div>
            </div>
          )}
        </form>

      </DrawerContent>
    </Drawer>
  )
}

interface DesktopViewProps {
  open: boolean
  onClose: () => void
  onSubmit: (e: React.FormEvent) => void
  currentTab: TabValue
  onTabChange: (value: TabValue) => void
  profileProps: ProfileTabProps
  tabs: TabConfig[]
  showGuestSignIn: boolean
  onGuestSignIn: () => void
}

const DesktopView: React.FC<DesktopViewProps> = ({
  open,
  onClose,
  onSubmit,
  currentTab,
  onTabChange,
  profileProps,
  tabs,
  showGuestSignIn,
  onGuestSignIn,
}) => {
  const t = useTranslations()
  const currentTabLabel = tabs.find(tab => tab.value === currentTab)?.label || ''

  return (
    <Dialog open={open} onOpenChange={nextOpen => !nextOpen && !profileProps.loading && onClose()}>
      <DialogContent
        className="bg-dialog text-foreground flex h-[500px] max-h-[90vh] w-[750px] flex-col rounded-3xl p-3 text-base leading-relaxed sm:max-w-[750px]"
        showCloseButton={false}
        onInteractOutside={e => profileProps.loading && e.preventDefault()}
        onEscapeKeyDown={e => profileProps.loading && e.preventDefault()}
      >
        <DialogHeader className="flex flex-row items-center justify-between py-2 pl-2.5">
          <DialogTitle className="text-foreground text-lg font-bold">
            {t('settings.title')}
          </DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={profileProps.loading}
            className="size-8"
          >
            <X className="text-foreground size-5" />
          </Button>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 gap-4">
          <div className="flex w-40 shrink-0 flex-col">
            <Tabs
              value={currentTab}
              onValueChange={value => onTabChange(value as TabValue)}
              className="w-full"
            >
              <TabsList className="flex h-auto w-full flex-col gap-1 bg-transparent p-0">
                {tabs.map(tab => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="data-[state=active]:bg-background data-[state=active]:text-primary w-full cursor-pointer justify-start gap-3 rounded-xl py-2.5 transition-all hover:bg-black/5 data-[state=active]:shadow-sm dark:hover:bg-white/5"
                  >
                    {tab.icon}
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <div className="bg-background flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border">
            <form onSubmit={onSubmit} className="flex flex-1 flex-col overflow-hidden">
              <ScrollArea className="flex-1">
                <div className="px-4 pb-4">
                  <h2 className="mb-4 pt-4 text-lg font-semibold">{currentTabLabel}</h2>
                  {currentTab === 'general' && (
                    <GeneralTab showGuestSignIn={showGuestSignIn} onGuestSignIn={onGuestSignIn} />
                  )}
                  {currentTab === 'profile' && <ProfileTab {...profileProps} />}
                </div>
              </ScrollArea>

              {currentTab === 'profile' && (
                <div className="border-border bg-background shrink-0 px-4 py-4">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={onClose}
                      disabled={profileProps.loading}
                      size="lg"
                      className="rounded-xl"
                      type="button"
                    >
                      {t('settings.cancel')}
                    </Button>
                    <Button
                      type="submit"
                      variant="default"
                      disabled={
                        profileProps.loading || !profileProps.isDirty || profileProps.success
                      }
                      size="lg"
                      className="rounded-xl"
                    >
                      {profileProps.loading ? (
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      ) : (
                        t('settings.saveChanges')
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export const UserSettingsDialog: React.FC<UserSettingsDialogProps> = ({ open, onClose }) => {
  const { user, updateProfile, openAuthModal } = useAuth()
  const t = useTranslations()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [currentTab, setCurrentTab] = useState<TabValue>('general')
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const profileSchema = z.object({
    firstName: z.string().min(1, { message: t('settings.firstNameRequired') }),
    lastName: z.string().min(1, { message: t('settings.lastNameRequired') }),
    phone: z.string().optional(),
  })

  const tabs: TabConfig[] = React.useMemo(
    () =>
      user
        ? [
            {
              value: 'general',
              label: t('settings.general'),
              icon: <Settings className="h-4 w-4" />,
            },
            { value: 'profile', label: t('settings.profile'), icon: <User className="h-4 w-4" /> },
          ]
        : [
            {
              value: 'general',
              label: t('settings.general'),
              icon: <Settings className="h-4 w-4" />,
            },
          ],
    [t, user]
  )

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
    },
  })

  useEffect(() => {
    if (!open) return

    if (user) {
      reset({
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone || '',
      })
    }

    setError(null)
    setSuccess(false)
    setCurrentTab('general')
  }, [open, user, reset])

  const onSubmit = async (data: ProfileFormData) => {
    if (!user) {
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      await updateProfile({
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone || undefined,
      })
      setSuccess(true)
      setTimeout(() => {
        onClose()
      }, 1500)
    } catch (err) {
      const errorMessage =
        err &&
        typeof err === 'object' &&
        'response' in err &&
        err.response &&
        typeof err.response === 'object' &&
        'data' in err.response &&
        err.response.data &&
        typeof err.response.data === 'object' &&
        'message' in err.response.data &&
        typeof err.response.data.message === 'string'
          ? err.response.data.message
          : t('settings.updateFailed')
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      onClose()
    }
  }

  const handleGuestSignIn = () => {
    handleClose()
    setTimeout(() => {
      openAuthModal()
    }, 0)
  }

  const profileProps: ProfileTabProps = {
    register,
    errors,
    loading,
    error,
    success,
    onClearError: () => setError(null),
    isDirty,
  }

  const commonProps = {
    open,
    onClose: handleClose,
    onSubmit: handleSubmit(onSubmit),
    currentTab,
    onTabChange: setCurrentTab,
    profileProps,
    tabs,
    showGuestSignIn: isMobile && !user,
    onGuestSignIn: handleGuestSignIn,
  }

  return isMobile ? <MobileView {...commonProps} /> : <DesktopView {...commonProps} />
}
