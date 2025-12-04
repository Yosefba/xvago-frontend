'use client';

import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';

interface UserSettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

// TODO: Port full UserSettingsDialog from src/components/Profile/UserSettingsDialog.tsx
export const UserSettingsDialog: React.FC<UserSettingsDialogProps> = ({ open, onClose }) => {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Settings</DialogTitle>
      <DialogContent>
        User settings dialog - to be implemented
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};
