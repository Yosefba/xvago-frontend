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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Drawer, DrawerContent, DrawerTitle, DrawerClose } from '@/components/ui/drawer'
import { cn } from '@/lib/utils'

const profileSchema = z.object({
  firstName: z.string().min(1, { message: 'First name is required' }),
  lastName: z.string().min(1, { message: 'Last name is required' }),
  phone: z.string().optional(),
})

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

interface TabPanelProps {
  children?: React.ReactNode
  value: TabValue
  currentValue: TabValue
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, currentValue }) => (
  <div
    role="tabpanel"
    className={cn('flex flex-1 flex-col overflow-auto', value !== currentValue && 'hidden')}
  >
    {value === currentValue && children}
  </div>
)

interface ActionButtonsProps {
  onCancel: () => void
  loading: boolean
  isDirty: boolean
  success: boolean
  fullWidth?: boolean
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  onCancel,
  loading,
  isDirty,
  success,
  fullWidth,
}) => {
  const t = useTranslations()

  return (
    <div className={cn('flex gap-2', fullWidth && 'w-full')}>
      <Button
        variant="outline"
        onClick={onCancel}
        disabled={loading}
        size="lg"
        className={cn('rounded-xl', fullWidth && 'flex-1')}
      >
        {t('settings.cancel')}
      </Button>
      <Button
        type="submit"
        variant="default"
        disabled={loading || !isDirty || success}
        size="lg"
        className={cn('rounded-xl', fullWidth && 'flex-1')}
      >
        {loading ? (
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          t('settings.saveChanges')
        )}
      </Button>
    </div>
  )
}

interface FormContentProps {
  register: ReturnType<typeof useForm<ProfileFormData>>['register']
  errors: ReturnType<typeof useForm<ProfileFormData>>['formState']['errors']
  loading: boolean
  error: string | null
  success: boolean
  onClearError: () => void
  currentTab: TabValue
}

const FormContent: React.FC<FormContentProps> = ({ currentTab, ...props }) => (
  <>
    <TabPanel value="general" currentValue={currentTab}>
      <GeneralTab />
    </TabPanel>
    <TabPanel value="profile" currentValue={currentTab}>
      <ProfileTab {...props} />
    </TabPanel>
  </>
)

interface MobileViewProps {
  open: boolean
  onClose: () => void
  onSubmit: (e: React.FormEvent) => void
  currentTab: TabValue
  onTabChange: (event: React.SyntheticEvent, newValue: TabValue) => void
  formProps: Omit<FormContentProps, 'currentTab'> & { isDirty: boolean }
  tabs: TabConfig[]
}

const MobileView: React.FC<MobileViewProps> = ({
  open,
  onClose,
  onSubmit,
  currentTab,
  onTabChange,
  formProps,
  tabs,
}) => {
  const t = useTranslations()

  const handleDrawerClose = (isOpen: boolean) => {
    if (!isOpen && !formProps.loading) {
      onClose()
    }
  }

  return (
    <Drawer
      open={open}
      onOpenChange={handleDrawerClose}
      dismissible={!formProps.loading}
      modal={true}
    >
      <DrawerContent className="text-foreground bg-background fixed right-0 bottom-0 left-0 z-50 flex h-[80vh] max-h-[90vh] flex-col rounded-t-3xl! text-base leading-relaxed outline-none">
        {/* Header - fixed */}
        <div className="flex shrink-0 items-center justify-between px-4 py-3">
          <DrawerTitle className="text-foreground text-lg font-semibold">
            {t('settings.title')}
          </DrawerTitle>
          <DrawerClose asChild>
            <Button
              variant="ghost"
              size="icon"
              disabled={formProps.loading}
              className="h-8 w-8 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
          </DrawerClose>
        </div>

        {/* Tabs - fixed */}
        <div className="mb-8 shrink-0 px-4">
          <Tabs
            value={currentTab}
            onValueChange={value => onTabChange({} as React.SyntheticEvent, value as TabValue)}
            className="w-full"
          >
            <TabsList className="flex h-10 w-full rounded-xl p-0.5">
              {tabs.map(tab => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="h-full flex-1 gap-2 rounded-xl"
                >
                  {tab.icon}
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Scrollable form content */}
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
            <FormContent currentTab={currentTab} {...formProps} />
          </div>

          {/* Sticky footer - outside scroll container */}
          {currentTab === 'profile' && (
            <div className="border-border bg-background shrink-0 border-t p-4 pb-[max(env(safe-area-inset-bottom),16px)]">
              <ActionButtons
                onCancel={onClose}
                loading={formProps.loading}
                isDirty={formProps.isDirty}
                success={formProps.success}
                fullWidth
              />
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
  onTabChange: (event: React.SyntheticEvent, newValue: TabValue) => void
  formProps: Omit<FormContentProps, 'currentTab'> & { isDirty: boolean }
  tabs: TabConfig[]
}

const DesktopView: React.FC<DesktopViewProps> = ({
  open,
  onClose,
  onSubmit,
  currentTab,
  onTabChange,
  formProps,
  tabs,
}) => {
  const t = useTranslations()

  return (
    <Dialog open={open} onOpenChange={open => !open && !formProps.loading && onClose()}>
      <DialogContent
        className="bg-background text-foreground flex h-[500px] max-h-[90vh] w-[750px] flex-col rounded-3xl px-6 pt-5 pb-0 text-base leading-relaxed sm:max-w-[750px]"
        showCloseButton={false}
        onInteractOutside={e => formProps.loading && e.preventDefault()}
        onEscapeKeyDown={e => formProps.loading && e.preventDefault()}
      >
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-foreground text-md font-semibold">
            {t('settings.title')}
          </DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={formProps.loading}
            className="h-8 w-8"
          >
            <X className="text-muted-foreground h-4 w-4" />
          </Button>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 gap-4">
          {/* Vertical Tabs */}
          <div className="flex w-40 shrink-0 flex-col">
            <Tabs
              value={currentTab}
              onValueChange={value => onTabChange({} as React.SyntheticEvent, value as TabValue)}
              className="w-full"
            >
              <TabsList className="flex h-auto w-full flex-col gap-1 bg-transparent p-0">
                {tabs.map(tab => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="data-[state=active]:bg-accent hover:bg-accent w-full cursor-pointer justify-start gap-2 rounded-xl py-2.25 data-[state=active]:shadow-none"
                  >
                    {tab.icon}
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {/* Content Area */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <form onSubmit={onSubmit} className="flex flex-1 flex-col overflow-hidden">
              <ScrollArea className="flex-1">
                <div className="px-6">
                  <FormContent currentTab={currentTab} {...formProps} />
                </div>
              </ScrollArea>

              {currentTab === 'profile' && (
                <DialogFooter className="px-4 py-4">
                  <ActionButtons
                    onCancel={onClose}
                    loading={formProps.loading}
                    isDirty={formProps.isDirty}
                    success={formProps.success}
                  />
                </DialogFooter>
              )}
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export const UserSettingsDialog: React.FC<UserSettingsDialogProps> = ({ open, onClose }) => {
  const { user, updateProfile } = useAuth()
  const t = useTranslations()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [currentTab, setCurrentTab] = useState<TabValue>('general')
  const [isMobile, setIsMobile] = useState(false)

  // Handle mobile detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640) // sm breakpoint
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const tabs: TabConfig[] = [
    { value: 'general', label: t('settings.general'), icon: <Settings className="h-4 w-4" /> },
    { value: 'profile', label: t('settings.profile'), icon: <User className="h-4 w-4" /> },
  ]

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

  React.useEffect(() => {
    if (open && user) {
      reset({
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone || '',
      })
      setError(null)
      setSuccess(false)
      setCurrentTab('profile')
    }
  }, [open, user, reset])

  const onSubmit = async (data: ProfileFormData) => {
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
          : 'Failed to update profile'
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

  const handleTabChange = (_event: React.SyntheticEvent, newValue: TabValue) => {
    setCurrentTab(newValue)
  }

  const formProps = {
    register,
    errors,
    loading,
    error,
    success,
    onClearError: () => setError(null),
    isDirty,
  }

  return isMobile ? (
    <MobileView
      open={open}
      onClose={handleClose}
      onSubmit={handleSubmit(onSubmit)}
      currentTab={currentTab}
      onTabChange={handleTabChange}
      formProps={formProps}
      tabs={tabs}
    />
  ) : (
    <DesktopView
      open={open}
      onClose={handleClose}
      onSubmit={handleSubmit(onSubmit)}
      currentTab={currentTab}
      onTabChange={handleTabChange}
      formProps={formProps}
      tabs={tabs}
    />
  )
}
