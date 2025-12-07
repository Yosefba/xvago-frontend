'use client';

import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Button,
  Divider,
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { Drawer } from 'vaul';
import { useSearch } from '../../contexts/SearchContext';
import { OccupancyPickerContent } from './OccupancyPickerContent';

interface MobileOccupancyPickerDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  maxRooms?: number;
  maxGuestsPerRoom?: number;
  maxChildAge?: number;
}

export const MobileOccupancyPickerDrawer: React.FC<MobileOccupancyPickerDrawerProps> = ({
  open,
  onOpenChange,
  maxRooms = 5,
  maxGuestsPerRoom = 10,
  maxChildAge = 17,
}) => {
  const { occupancy, setOccupancy } = useSearch();
  const [viewportHeight, setViewportHeight] = useState<number>(
    window.visualViewport?.height || window.innerHeight
  );

  // Handle viewport height changes (especially for mobile keyboard)
  useEffect(() => {
    const updateHeight = () => {
      const height = window.visualViewport?.height || window.innerHeight;
      setViewportHeight(height);
    };

    // Listen to visualViewport for better mobile keyboard support
    window.visualViewport?.addEventListener('resize', updateHeight);
    window.addEventListener('resize', updateHeight);

    return () => {
      window.visualViewport?.removeEventListener('resize', updateHeight);
      window.removeEventListener('resize', updateHeight);
    };
  }, []);

  const totalAdults = occupancy.reduce((sum, room) => sum + room.adults, 0);
  const totalChildren = occupancy.reduce((sum, room) => sum + room.children.length, 0);
  const totalGuests = totalAdults + totalChildren;

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        {/* Overlay */}
        <Drawer.Overlay
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(2px)',
            zIndex: 1400,
          }}
        />

        {/* Drawer Content */}
        <Drawer.Content
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            minHeight: 0.85 * viewportHeight,
            maxHeight: viewportHeight,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'var(--background)',
            borderTopLeftRadius: '20px',
            borderTopRightRadius: '20px',
            zIndex: 1500,
            outline: 'none',
          }}
        >
          {/* Drag Handle */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              pt: 1.5,
              pb: 1,
              cursor: 'grab',
              '&:active': {
                cursor: 'grabbing',
              },
            }}
          >
            <Box
              sx={{
                width: '40px',
                height: '4px',
                backgroundColor: 'divider',
                borderRadius: '2px',
              }}
            />
          </Box>

          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2.5,
              pb: 2,
            }}
          >
            <Box>
              <Drawer.Title asChild>
                <Typography
                  variant="h6"
                  sx={{
                    fontSize: '1.375rem',
                    fontWeight: 600,
                    color: 'text.primary',
                  }}
                >
                  Guests & Rooms
                </Typography>
              </Drawer.Title>
              <Typography
                variant="body2"
                sx={{
                  fontSize: '0.875rem',
                  color: 'text.secondary',
                  mt: 0.5,
                }}
              >
                {totalGuests} {totalGuests === 1 ? 'guest' : 'guests'} • {occupancy.length} {occupancy.length === 1 ? 'room' : 'rooms'}
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={() => onOpenChange(false)}
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: 'text.primary',
                  backgroundColor: 'action.hover',
                },
              }}
            >
              <Close />
            </IconButton>
          </Box>

          <Divider />

          {/* Rooms List */}
          <Box
            sx={{
              flex: 1,
              overflow: 'auto',
              px: 2.5,
              pt: 2.5,
            }}
          >
            <OccupancyPickerContent
              occupancy={occupancy}
              onOccupancyChange={setOccupancy}
              maxRooms={maxRooms}
              maxGuestsPerRoom={maxGuestsPerRoom}
              maxChildAge={maxChildAge}
              variant="mobile"
            />
          </Box>

          {/* Footer with Done Button */}
          <Box
            sx={{
              flexShrink: 0,
              p: 2.5,
              pt: 2,
              borderTop: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.paper',
            }}
          >
            <Button
              fullWidth
              variant="contained"
              onClick={() => onOpenChange(false)}
              sx={{
                py: 1.75,
                fontWeight: 600,
                fontSize: '1rem',
                textTransform: 'none',
                borderRadius: 2,
                boxShadow: 'none',
                '&:hover': {
                  boxShadow: 'none',
                },
              }}
            >
              Done
            </Button>
          </Box>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
