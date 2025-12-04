import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  IconButton,
  Typography,
  CircularProgress,
  useMediaQuery,
  useTheme,
  Tabs,
  Tab,
  ThemeProvider,
} from '@mui/material';
import { Close, Person, Settings } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Drawer } from 'vaul';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../auth/authContext';
import { ProfileTab, ProfileFormData } from './ProfileTab';
import { GeneralTab } from './GeneralTab';

const profileSchema = z.object({
  firstName: z.string().min(1, { message: 'First name is required' }),
  lastName: z.string().min(1, { message: 'Last name is required' }),
  phone: z.string().optional(),
});

interface UserSettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

type TabValue = 'general' | 'profile';

interface TabConfig {
  value: TabValue;
  label: string;
  icon: React.ReactElement;
}

interface TabPanelProps {
  children?: React.ReactNode;
  value: TabValue;
  currentValue: TabValue;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, currentValue }) => (
  <Box
    role="tabpanel"
    hidden={value !== currentValue}
    sx={{ flex: 1, overflow: 'auto', display: value === currentValue ? 'flex' : 'none', flexDirection: 'column' }}
  >
    {value === currentValue && children}
  </Box>
);

interface ActionButtonsProps {
  onCancel: () => void;
  loading: boolean;
  isDirty: boolean;
  success: boolean;
  fullWidth?: boolean;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({ onCancel, loading, isDirty, success, fullWidth }) => {
  const { t } = useTranslation();

  return (
    <Box sx={{ display: 'flex', gap: 1 }}>
      <Button variant="outlined" onClick={onCancel} disabled={loading} fullWidth={fullWidth} sx={{ borderRadius: 4 }}>
        {t('settings.cancel')}
      </Button>
      <Button type="submit" variant="contained" disabled={loading || !isDirty || success} fullWidth={fullWidth} sx={{ borderRadius: 4 }}>
        {loading ? <CircularProgress size={24} /> : t('settings.saveChanges')}
      </Button>
    </Box>
  );
};

interface FormContentProps {
  register: any;
  errors: any;
  loading: boolean;
  error: string | null;
  success: boolean;
  onClearError: () => void;
  currentTab: TabValue;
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
);

interface MobileViewProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  currentTab: TabValue;
  onTabChange: (event: React.SyntheticEvent, newValue: TabValue) => void;
  formProps: Omit<FormContentProps, 'currentTab'> & { isDirty: boolean };
  tabs: TabConfig[];
}

const MobileView: React.FC<MobileViewProps> = ({ open, onClose, onSubmit, currentTab, onTabChange, formProps, tabs }) => {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Drawer.Root open={open} onOpenChange={onClose} dismissible shouldScaleBackground={false} modal={true}>
      <Drawer.Portal>
        <Drawer.Overlay
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            zIndex: 1400,
          }}
        />
        <Drawer.Content
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            height: '80vh',
            maxHeight: '90vh', // Remove fixed height
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: theme.palette.background.paper,
            borderTopLeftRadius: '24px',
            borderTopRightRadius: '24px',
            zIndex: 1500,
            outline: 'none',
          }}
        >
          <ThemeProvider theme={theme}>
            {/* Handle for dragging */}
            <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1, pb: 0.5, flexShrink: 0 }}>
              <Box sx={{ width: 32, height: 3, borderRadius: 1, bgcolor: 'divider' }} />
            </Box>

            {/* Header - fixed */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 3,
                py: 1,
                flexShrink: 0,
              }}
            >
              <Typography variant="h6" fontWeight={600} color="text.primary">
                {t('settings.title')}
              </Typography>
              <IconButton size="small" onClick={onClose} disabled={formProps.loading}>
                <Close fontSize="small" sx={{ color: 'text.secondary' }} />
              </IconButton>
            </Box>

            {/* Tabs - fixed */}
            <Box px={2.5} pt={1} sx={{ flexShrink: 0 }}>
              <Tabs value={currentTab} onChange={onTabChange} slotProps={{ indicator: { style: { display: 'none' } } }}>
                {tabs.map(tab => (
                  <Tab
                    key={tab.value}
                    value={tab.value}
                    label={tab.label}
                    icon={tab.icon}
                    iconPosition="start"
                    sx={{
                      minHeight: 0,
                      borderRadius: 3,
                      '&.Mui-selected': {
                        backgroundColor: 'action.selected',
                      },
                    }}
                  />
                ))}
              </Tabs>
            </Box>

            {/* Scrollable form content */}
            <Box
              component="form"
              onSubmit={onSubmit}
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                minHeight: 0, // Critical for flex scrolling
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  flexGrow: 1,
                  overflowY: 'auto',
                  overscrollBehavior: 'contain',
                  WebkitOverflowScrolling: 'touch',
                  px: 2.5,
                  pb: 2,
                }}
              >
                <FormContent currentTab={currentTab} {...formProps} />
              </Box>

              {/* Sticky footer - outside scroll container */}
              {currentTab === 'profile' && (
                <Box
                  sx={{
                    bgcolor: 'background.paper',
                    borderTop: 1,
                    borderColor: 'divider',
                    p: 2.5,
                    flexShrink: 0,
                    // Add safe area for iOS
                    paddingBottom: 'max(env(safe-area-inset-bottom), 16px)',
                  }}
                >
                  <ActionButtons
                    onCancel={onClose}
                    loading={formProps.loading}
                    isDirty={formProps.isDirty}
                    success={formProps.success}
                    fullWidth
                  />
                </Box>
              )}
            </Box>
          </ThemeProvider>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};

interface DesktopViewProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  currentTab: TabValue;
  onTabChange: (event: React.SyntheticEvent, newValue: TabValue) => void;
  formProps: Omit<FormContentProps, 'currentTab'> & { isDirty: boolean };
  tabs: TabConfig[];
}

const DesktopView: React.FC<DesktopViewProps> = ({ open, onClose, onSubmit, currentTab, onTabChange, formProps, tabs }) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" slotProps={{ paper: { sx: { borderRadius: 6, m: 0, width: 750 } } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" fontWeight={600} color="text.primary">
          {t('settings.title')}
        </Typography>
        <IconButton size="small" onClick={onClose} disabled={formProps.loading} sx={{ p: 0.5 }}>
          <Close fontSize="small" sx={{ color: 'text.secondary' }} />
        </IconButton>
      </DialogTitle>

      <Box sx={{ display: 'flex', height: 500, maxHeight: '90vh', px: 2, gap: 2 }}>
        <Box sx={{ width: 160, display: 'flex', flexDirection: 'column' }}>
          <Tabs orientation="vertical" value={currentTab} onChange={onTabChange} slotProps={{ indicator: { style: { display: 'none' } } }}>
            {tabs.map(tab => (
              <Tab
                key={tab.value}
                value={tab.value}
                label={tab.label}
                icon={tab.icon}
                iconPosition="start"
                sx={{
                  minHeight: 0,
                  alignItems: 'center',
                  justifyContent: 'start',
                  borderRadius: 3,
                  px: 1,
                  mb: 0.5,
                  '&.Mui-selected': {
                    backgroundColor: 'action.hover',
                  },
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  },
                }}
              />
            ))}
          </Tabs>
        </Box>

        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Box component="form" onSubmit={onSubmit} sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <DialogContent sx={{ flex: 1, overflow: 'auto', py: 0 }}>
              <FormContent currentTab={currentTab} {...formProps} />
            </DialogContent>

            {currentTab === 'profile' && (
              <DialogActions sx={{ px: 2, py: 1.5 }}>
                <ActionButtons onCancel={onClose} loading={formProps.loading} isDirty={formProps.isDirty} success={formProps.success} />
              </DialogActions>
            )}
          </Box>
        </Box>
      </Box>
    </Dialog>
  );
};

export const UserSettingsDialog: React.FC<UserSettingsDialogProps> = ({ open, onClose }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { user, updateProfile } = useAuth();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [currentTab, setCurrentTab] = useState<TabValue>('general');

  const tabs: TabConfig[] = [
    // { value: 'general', label: t('settings.general'), icon: <Settings fontSize="small" /> },
    { value: 'profile', label: t('settings.profile'), icon: <Person fontSize="small" /> },
  ];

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
  });

  React.useEffect(() => {
    if (open && user) {
      reset({
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone || '',
      });
      setError(null);
      setSuccess(false);
      setCurrentTab('profile');
    }
  }, [open, user, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await updateProfile({
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone || undefined,
      });
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: TabValue) => {
    setCurrentTab(newValue);
  };

  const formProps = {
    register,
    errors,
    loading,
    error,
    success,
    onClearError: () => setError(null),
    isDirty,
  };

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
  );
};
