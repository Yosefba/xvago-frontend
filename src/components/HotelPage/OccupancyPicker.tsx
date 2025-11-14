import React, { useState } from 'react';
import { Box, Typography, Paper, IconButton, Button, Popover, Select, MenuItem, Divider, useMediaQuery, useTheme } from '@mui/material';
import { People, ChildCare, Add, Remove, Close, ExpandMore } from '@mui/icons-material';
import { RoomOccupancy, RoomOccupancyConfig } from '../../types/general';
import { useSearch } from '../../context/SearchContext';

interface OccupancyPickerProps {
  maxRooms?: number;
  maxGuestsPerRoom?: number;
  maxChildAge?: number;
}

interface CounterProps {
  label: string;
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  disabled?: { increment: boolean; decrement: boolean };
  icon: React.ReactNode;
}

interface ChildAgeSelectorProps {
  age: number;
  childIndex: number;
  maxChildAge: number;
  onAgeChange: (age: number) => void;
  onRemove: () => void;
}

interface RoomCardProps {
  room: RoomOccupancy;
  roomIndex: number;
  canRemove: boolean;
  maxGuestsPerRoom: number;
  maxChildAge: number;
  onAdultsChange: (delta: number) => void;
  onAddChild: () => void;
  onRemoveChild: (childIndex: number) => void;
  onChildAgeChange: (childIndex: number, age: number) => void;
  onRemoveRoom: () => void;
}

interface TriggerButtonProps {
  summaryText: string;
  isOpen: boolean;
  onClick: (event: React.MouseEvent<HTMLElement>) => void;
}

const Counter: React.FC<CounterProps> = ({ label, value, onIncrement, onDecrement, disabled, icon }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {icon}
      <Typography variant="body2" sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
        {label}
      </Typography>
    </Box>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <IconButton
        size="small"
        onClick={onDecrement}
        disabled={disabled?.decrement}
        sx={{
          border: '1px solid',
          borderColor: 'rgba(0, 0, 0, 0.12)',
          backgroundColor: 'white',
          '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
          '&.Mui-disabled': { opacity: 0.3 },
        }}
      >
        <Remove sx={{ fontSize: '1rem' }} />
      </IconButton>
      <Typography variant="body2" sx={{ minWidth: '32px', textAlign: 'center', fontSize: '0.9375rem', fontWeight: 500 }}>
        {value}
      </Typography>
      <IconButton
        size="small"
        onClick={onIncrement}
        disabled={disabled?.increment}
        sx={{
          border: '1px solid',
          borderColor: 'rgba(0, 0, 0, 0.12)',
          backgroundColor: 'white',
          '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
          '&.Mui-disabled': { opacity: 0.3 },
        }}
      >
        <Add sx={{ fontSize: '1rem' }} />
      </IconButton>
    </Box>
  </Box>
);

const ChildAgeSelector: React.FC<ChildAgeSelectorProps> = ({ age, childIndex, maxChildAge, onAgeChange, onRemove }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pl: 4 }}>
    <Typography variant="caption" sx={{ fontSize: '0.75rem', color: 'text.disabled', minWidth: '60px' }}>
      Child {childIndex + 1} age
    </Typography>
    <Select
      value={age}
      onChange={(e) => onAgeChange(Number(e.target.value))}
      size="small"
      sx={{
        flex: 1,
        backgroundColor: 'white',
        fontSize: '0.875rem',
        '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 0, 0, 0.12)' },
      }}
    >
      {Array.from({ length: maxChildAge + 1 }, (_, i) => i).map((ageOption) => (
        <MenuItem key={ageOption} value={ageOption}>
          {ageOption} {ageOption === 1 ? 'year' : 'years'}
        </MenuItem>
      ))}
    </Select>
    <IconButton
      size="small"
      onClick={onRemove}
      sx={{ color: 'text.disabled', '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)', color: 'error.main' } }}
    >
      <Close sx={{ fontSize: '1rem' }} />
    </IconButton>
  </Box>
);

const RoomCard: React.FC<RoomCardProps> = ({
  room,
  roomIndex,
  canRemove,
  maxGuestsPerRoom,
  maxChildAge,
  onAdultsChange,
  onAddChild,
  onRemoveChild,
  onChildAgeChange,
  onRemoveRoom,
}) => {
  const totalGuests = room.adults + room.children.length;
  const canAddAdult = totalGuests < maxGuestsPerRoom;
  const canAddChild = totalGuests < maxGuestsPerRoom;
  const canRemoveAdult = room.adults > 1;

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        mb: 2,
        borderRadius: 1.5,
        border: '1px solid',
        borderColor: 'rgba(0, 0, 0, 0.08)',
        backgroundColor: '#fafbfc',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="subtitle2" sx={{ fontSize: '0.875rem', fontWeight: 600, color: 'text.secondary' }}>
          Room {roomIndex + 1}
        </Typography>
        {canRemove && (
          <Button
            size="small"
            onClick={onRemoveRoom}
            sx={{
              minWidth: 'auto',
              px: 1.5,
              py: 0.5,
              fontSize: '0.75rem',
              fontWeight: 500,
              color: 'error.main',
              textTransform: 'none',
              '&:hover': { backgroundColor: 'error.50' },
            }}
          >
            Remove
          </Button>
        )}
      </Box>

      <Counter
        label="Adults"
        value={room.adults}
        onIncrement={() => onAdultsChange(1)}
        onDecrement={() => onAdultsChange(-1)}
        disabled={{ increment: !canAddAdult, decrement: !canRemoveAdult }}
        icon={<People sx={{ fontSize: '1.125rem', color: 'text.disabled' }} />}
      />

      <Counter
        label="Children"
        value={room.children.length}
        onIncrement={onAddChild}
        onDecrement={() => onRemoveChild(room.children.length - 1)}
        disabled={{ increment: !canAddChild, decrement: room.children.length === 0 }}
        icon={<ChildCare sx={{ fontSize: '1rem', color: 'text.disabled' }} />}
      />

      {room.children.length > 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {room.children.map((age, childIndex) => (
            <ChildAgeSelector
              key={childIndex}
              age={age}
              childIndex={childIndex}
              maxChildAge={maxChildAge}
              onAgeChange={(age) => onChildAgeChange(childIndex, age)}
              onRemove={() => onRemoveChild(childIndex)}
            />
          ))}
        </Box>
      )}
    </Paper>
  );
};

const TriggerButton: React.FC<TriggerButtonProps> = ({ summaryText, isOpen, onClick }) => (
  <Paper
    elevation={0}
    sx={{
      p: 2,
      borderRadius: 2,
      border: '1px solid',
      borderColor: isOpen ? 'primary.main' : 'rgba(0, 0, 0, 0.08)',
      backgroundColor: '#fafbfc',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      '&:hover': {
        borderColor: 'rgba(0, 0, 0, 0.2)',
        backgroundColor: '#f5f6f7',
      },
    }}
    onClick={onClick}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Box>
        <Typography
          variant="caption"
          sx={{
            fontSize: '0.75rem',
            fontWeight: 500,
            color: 'text.disabled',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}
        >
          Guests & Rooms
        </Typography>
        <Typography variant="body1" sx={{ mt: 0.5, fontSize: '0.9375rem', fontWeight: 500, color: 'text.primary' }}>
          {summaryText}
        </Typography>
      </Box>
      <ExpandMore
        sx={{
          color: 'text.disabled',
          transition: 'transform 0.2s ease',
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
        }}
      />
    </Box>
  </Paper>
);

/**
 * OccupancyPicker - A complete room occupancy selector
 * Allows users to configure multiple rooms with adults and children
 * Max 6 guests per room (adults + children combined)
 */
export const OccupancyPicker: React.FC<OccupancyPickerProps> = ({
  maxRooms = 5,
  maxGuestsPerRoom = 6,
  maxChildAge = 17,
}) => {
  const { occupancy: value, setOccupancy: onChange } = useSearch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  const totalAdults = value.reduce((sum, room) => sum + room.adults, 0);
  const totalChildren = value.reduce((sum, room) => sum + room.children.length, 0);

  const getSummaryText = () => {
    const parts = [`${value.length} ${value.length === 1 ? 'Room' : 'Rooms'}`];
    parts.push(`${totalAdults} ${totalAdults === 1 ? 'Adult' : 'Adults'}`);
    if (totalChildren > 0) {
      parts.push(`${totalChildren} ${totalChildren === 1 ? 'Child' : 'Children'}`);
    }
    return parts.join(', ');
  };

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const updateRoom = (roomIndex: number, updates: Partial<RoomOccupancy>) => {
    const newConfig = [...value];
    newConfig[roomIndex] = { ...newConfig[roomIndex], ...updates };
    onChange(newConfig);
  };

  const changeAdults = (roomIndex: number, delta: number) => {
    const room = value[roomIndex];
    const totalGuests = room.adults + room.children.length;
    const newAdults = room.adults + delta;

    if (newAdults < 1) return;
    if (delta > 0 && totalGuests >= maxGuestsPerRoom) return;

    updateRoom(roomIndex, { adults: newAdults });
  };

  const addChild = (roomIndex: number) => {
    const room = value[roomIndex];
    const totalGuests = room.adults + room.children.length;

    if (totalGuests < maxGuestsPerRoom) {
      updateRoom(roomIndex, { children: [...room.children, 0] });
    }
  };

  const removeChild = (roomIndex: number, childIndex: number) => {
    const room = value[roomIndex];
    const newChildren = room.children.filter((_, i) => i !== childIndex);
    updateRoom(roomIndex, { children: newChildren });
  };

  const updateChildAge = (roomIndex: number, childIndex: number, age: number) => {
    const room = value[roomIndex];
    const newChildren = [...room.children];
    newChildren[childIndex] = age;
    updateRoom(roomIndex, { children: newChildren });
  };

  const addRoom = () => {
    if (value.length < maxRooms) {
      onChange([...value, { adults: 2, children: [] }]);
    }
  };

  const removeRoom = (roomIndex: number) => {
    if (value.length > 1) {
      onChange(value.filter((_, i) => i !== roomIndex));
    }
  };

  return (
    <>
      <TriggerButton summaryText={getSummaryText()} isOpen={open} onClick={handleOpen} />

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              width: isMobile ? '100vw' : 420,
              maxWidth: '100vw',
              maxHeight: isMobile ? '85vh' : '600px',
              borderRadius: 2,
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
            },
          },
        }}
      >
        <Box sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
            <Typography variant="h6" sx={{ fontSize: '1.125rem', fontWeight: 600, color: 'text.primary' }}>
              Select Rooms & Guests
            </Typography>
            <IconButton
              size="small"
              onClick={handleClose}
              sx={{ color: 'text.disabled', '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' } }}
            >
              <Close fontSize="small" />
            </IconButton>
          </Box>

          <Box sx={{ maxHeight: isMobile ? 'calc(85vh - 180px)' : '450px', overflowY: 'auto' }}>
            {value.map((room, roomIndex) => (
              <RoomCard
                key={roomIndex}
                room={room}
                roomIndex={roomIndex}
                canRemove={value.length > 1}
                maxGuestsPerRoom={maxGuestsPerRoom}
                maxChildAge={maxChildAge}
                onAdultsChange={(delta) => changeAdults(roomIndex, delta)}
                onAddChild={() => addChild(roomIndex)}
                onRemoveChild={(childIndex) => removeChild(roomIndex, childIndex)}
                onChildAgeChange={(childIndex, age) => updateChildAge(roomIndex, childIndex, age)}
                onRemoveRoom={() => removeRoom(roomIndex)}
              />
            ))}
          </Box>

          {value.length < maxRooms && (
            <>
              <Divider sx={{ my: 2 }} />
              <Button
                fullWidth
                variant="outlined"
                onClick={addRoom}
                startIcon={<Add />}
                sx={{
                  py: 1.25,
                  borderColor: 'rgba(0, 0, 0, 0.12)',
                  color: 'text.secondary',
                  fontWeight: 500,
                  textTransform: 'none',
                  '&:hover': { borderColor: 'primary.main', backgroundColor: 'rgba(0, 0, 0, 0.02)' },
                }}
              >
                Add Another Room
              </Button>
            </>
          )}

          <Button
            fullWidth
            variant="contained"
            onClick={handleClose}
            sx={{ mt: 2, py: 1.25, fontWeight: 500, textTransform: 'none', boxShadow: 'none', '&:hover': { boxShadow: 'none' } }}
          >
            Done
          </Button>
        </Box>
      </Popover>
    </>
  );
};

// Demo Component
export default function Demo() {
  const [occupancy, setOccupancy] = useState<RoomOccupancyConfig>([
    { adults: 2, children: [5, 8] },
    { adults: 1, children: [] },
  ]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: '#f5f6f7',
        p: { xs: 2, sm: 4 },
      }}
    >
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <Typography
          variant="h4"
          sx={{
            mb: 1,
            fontSize: { xs: '1.5rem', sm: '2rem' },
            fontWeight: 600,
          }}
        >
          Room Occupancy Picker
        </Typography>
        <Typography
          variant="body2"
          sx={{
            mb: 4,
            color: 'text.secondary',
          }}
        >
          Select rooms, adults, and children with their ages
        </Typography>

        <OccupancyPicker value={occupancy} onChange={setOccupancy} />

        <Paper
          elevation={0}
          sx={{
            mt: 3,
            p: 3,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'rgba(0, 0, 0, 0.08)',
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{
              mb: 2,
              fontSize: '0.875rem',
              fontWeight: 600,
              color: 'text.secondary',
            }}
          >
            Current Configuration:
          </Typography>
          <Box
            component="pre"
            sx={{
              p: 2,
              backgroundColor: '#fafbfc',
              borderRadius: 1,
              fontSize: '0.8125rem',
              overflow: 'auto',
              color: 'text.secondary',
            }}
          >
            {JSON.stringify(occupancy, null, 2)}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
