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
} from '@mui/material';
import { Close, Person } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Drawer } from 'vaul';
import { useAuth } from '../../auth/authContext';
import { ProfileTab, ProfileFormData } from './ProfileTab';

const profileSchema = z.object({
  firstName: z.string().min(1, { message: 'First name is required' }),
  lastName: z.string().min(1, { message: 'Last name is required' }),
  phone: z.string().optional(),
});

interface UserSettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

type TabValue = 'profile';

const tabs = [{ value: 'profile' as TabValue, label: 'Profile', icon: <Person fontSize="small" /> }];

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

const ActionButtons: React.FC<ActionButtonsProps> = ({ onCancel, loading, isDirty, success, fullWidth }) => (
  <Box sx={{ display: 'flex', gap: 1 }}>
    <Button variant="outlined" onClick={onCancel} disabled={loading} fullWidth={fullWidth}>
      Cancel
    </Button>
    <Button type="submit" variant="contained" disabled={loading || !isDirty || success} fullWidth={fullWidth}>
      {loading ? <CircularProgress size={24} /> : 'Save Changes'}
    </Button>
  </Box>
);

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
  <TabPanel value="profile" currentValue={currentTab}>
    <Box sx={{ py: 3 }}>
      <ProfileTab {...props} />
    </Box>
  </TabPanel>
);

interface MobileViewProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  currentTab: TabValue;
  onTabChange: (event: React.SyntheticEvent, newValue: TabValue) => void;
  formProps: Omit<FormContentProps, 'currentTab'> & { isDirty: boolean };
}

const MobileView: React.FC<MobileViewProps> = ({ open, onClose, onSubmit, currentTab, onTabChange, formProps }) => {
  const theme = useTheme();

  return (
    <Drawer.Root open={open} onOpenChange={onClose} dismissible shouldScaleBackground>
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
            minHeight: '85vh',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: theme.palette.background.paper,
            borderTopLeftRadius: '24px',
            borderTopRightRadius: '24px',
            zIndex: 1500,
            outline: 'none',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1, pb: 0.5 }}>
            <Box sx={{ width: 32, height: 3, borderRadius: 1, bgcolor: 'divider' }} />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 3, py: 1 }}>
            <Typography variant="h6" fontWeight={600} color="text.primary">
              Settings
            </Typography>
            <IconButton size="small" onClick={onClose} disabled={formProps.loading}>
              <Close fontSize="small" sx={{ color: 'text.secondary' }} />
            </IconButton>
          </Box>

          <Box px={2.5} pt={1}>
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

            <Box component="form" onSubmit={onSubmit} sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <Box sx={{ flexGrow: 1, minHeight: 0, overflowY: 'auto' }}>
                <FormContent currentTab={currentTab} {...formProps} />
              </Box>

              <Box sx={{ bgcolor: 'background.paper' }}>
                <ActionButtons
                  onCancel={onClose}
                  loading={formProps.loading}
                  isDirty={formProps.isDirty}
                  success={formProps.success}
                  fullWidth
                />
              </Box>
            </Box>
          </Box>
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
}

const DesktopView: React.FC<DesktopViewProps> = ({ open, onClose, onSubmit, currentTab, onTabChange, formProps }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth slotProps={{ paper: { sx: { borderRadius: 6, m: 0 } } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" fontWeight={600} color="text.primary">
          Settings
        </Typography>
        <IconButton size="small" onClick={onClose} disabled={formProps.loading} sx={{ p: 0.5 }}>
          <Close fontSize="small" sx={{ color: 'text.secondary' }} />
        </IconButton>
      </DialogTitle>

      <Box sx={{ display: 'flex', height: '600px', maxHeight: '90vh', px: 2 }}>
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
                  '&.Mui-selected': {
                    backgroundColor: 'action.selected',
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
            <DialogContent sx={{ flex: 1, overflow: 'auto' }}>
              <FormContent currentTab={currentTab} {...formProps} />
            </DialogContent>

            <DialogActions sx={{ px: 2, py: 1.5 }}>
              <ActionButtons onCancel={onClose} loading={formProps.loading} isDirty={formProps.isDirty} success={formProps.success} />
            </DialogActions>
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [currentTab, setCurrentTab] = useState<TabValue>('profile');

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
    />
  ) : (
    <DesktopView
      open={open}
      onClose={handleClose}
      onSubmit={handleSubmit(onSubmit)}
      currentTab={currentTab}
      onTabChange={handleTabChange}
      formProps={formProps}
    />
  );
};
