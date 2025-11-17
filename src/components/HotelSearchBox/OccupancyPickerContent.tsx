import React from 'react';
import { Box, Typography, IconButton, Button, Select, MenuItem, Paper } from '@mui/material';
import { People, ChildCare, Add, Remove, Close } from '@mui/icons-material';
import { RoomOccupancy } from '../../types/general';

interface OccupancyPickerContentProps {
  occupancy: RoomOccupancy[];
  onOccupancyChange: (occupancy: RoomOccupancy[]) => void;
  maxRooms?: number;
  maxGuestsPerRoom?: number;
  maxChildAge?: number;
  variant?: 'mobile' | 'desktop';
}

interface CounterProps {
  label: string;
  caption?: string;
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  disabled?: { increment: boolean; decrement: boolean };
  icon: React.ReactNode;
  variant?: 'mobile' | 'desktop';
}

interface ChildAgeSelectorProps {
  age: number;
  childIndex: number;
  maxChildAge: number;
  onAgeChange: (age: number) => void;
  onRemove: () => void;
  variant?: 'mobile' | 'desktop';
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
  variant?: 'mobile' | 'desktop';
}

const Counter: React.FC<CounterProps> = ({ label, caption, value, onIncrement, onDecrement, disabled, icon, variant = 'desktop' }) => {
  const isMobile = variant === 'mobile';

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: isMobile ? 2.5 : 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: isMobile ? 1.5 : 1 }}>
        {icon}
        <Box>
          <Typography
            variant="body1"
            sx={{
              fontSize: isMobile ? '0.9375rem' : '0.875rem',
              fontWeight: isMobile ? 500 : 'normal',
              color: isMobile ? 'text.primary' : 'text.secondary',
            }}
          >
            {label}
          </Typography>
          {caption && (
            <Typography
              variant="caption"
              sx={{
                fontSize: isMobile ? '0.6875rem' : '0.6875rem',
                color: 'text.disabled',
                display: 'block',
                mt: 0.25,
              }}
            >
              {caption}
            </Typography>
          )}
        </Box>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: isMobile ? 1.5 : 1 }}>
        <IconButton
          size={isMobile ? 'medium' : 'small'}
          onClick={onDecrement}
          disabled={disabled?.decrement}
          sx={{
            border: isMobile ? '1.5px solid' : '1px solid',
            borderColor: disabled?.decrement ? 'rgba(0, 0, 0, 0.08)' : isMobile ? 'rgba(0, 0, 0, 0.15)' : 'rgba(0, 0, 0, 0.12)',
            backgroundColor: 'white',
            width: isMobile ? 36 : 32,
            height: isMobile ? 36 : 32,
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
              borderColor: isMobile ? 'rgba(0, 0, 0, 0.25)' : 'rgba(0, 0, 0, 0.2)',
            },
            '&.Mui-disabled': {
              opacity: 0.3,
              borderColor: 'rgba(0, 0, 0, 0.08)',
            },
          }}
        >
          <Remove sx={{ fontSize: isMobile ? '1.125rem' : '1rem' }} />
        </IconButton>
        <Typography
          variant="body1"
          sx={{
            minWidth: isMobile ? '40px' : '32px',
            textAlign: 'center',
            fontSize: isMobile ? '1rem' : '0.9375rem',
            fontWeight: isMobile ? 600 : 500,
            color: 'text.primary',
          }}
        >
          {value}
        </Typography>
        <IconButton
          size={isMobile ? 'medium' : 'small'}
          onClick={onIncrement}
          disabled={disabled?.increment}
          sx={{
            border: isMobile ? '1.5px solid' : '1px solid',
            borderColor: disabled?.increment ? 'rgba(0, 0, 0, 0.08)' : isMobile ? 'rgba(0, 0, 0, 0.15)' : 'rgba(0, 0, 0, 0.12)',
            backgroundColor: 'white',
            width: isMobile ? 36 : 32,
            height: isMobile ? 36 : 32,
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
              borderColor: isMobile ? 'rgba(0, 0, 0, 0.25)' : 'rgba(0, 0, 0, 0.2)',
            },
            '&.Mui-disabled': {
              opacity: 0.3,
              borderColor: 'rgba(0, 0, 0, 0.08)',
            },
          }}
        >
          <Add sx={{ fontSize: isMobile ? '1.125rem' : '1rem' }} />
        </IconButton>
      </Box>
    </Box>
  );
};

const ChildAgeSelector: React.FC<ChildAgeSelectorProps> = ({
  age,
  childIndex,
  maxChildAge,
  onAgeChange,
  onRemove,
  variant = 'desktop',
}) => {
  const isMobile = variant === 'mobile';

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        pl: isMobile ? 4.5 : 4,
        mb: isMobile ? 1.5 : 0,
      }}
    >
      <Typography
        variant={isMobile ? 'body2' : 'caption'}
        sx={{
          fontSize: isMobile ? '0.875rem' : '0.75rem',
          color: isMobile ? 'text.secondary' : 'text.disabled',
          minWidth: isMobile ? '80px' : '60px',
          fontWeight: isMobile ? 500 : 'normal',
        }}
      >
        Child {childIndex + 1} age
      </Typography>
      <Select
        value={age}
        onChange={e => onAgeChange(Number(e.target.value))}
        size="small"
        MenuProps={{
          disablePortal: true,
          disableEnforceFocus: isMobile,
          disableAutoFocus: isMobile,
          slotProps: {
            root: {
              style: { zIndex: isMobile ? 1501 : 1300 },
            },
          },
        }}
        sx={{
          flex: 1,
          backgroundColor: 'white',
          fontSize: isMobile ? '0.9375rem' : '0.875rem',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: isMobile ? 'rgba(0, 0, 0, 0.15)' : 'rgba(0, 0, 0, 0.12)',
            borderWidth: isMobile ? '1.5px' : '1px',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: isMobile ? 'rgba(0, 0, 0, 0.25)' : 'rgba(0, 0, 0, 0.2)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: 'primary.main',
          },
        }}
      >
        {Array.from({ length: maxChildAge + 1 }, (_, i) => i).map(ageOption => (
          <MenuItem key={ageOption} value={ageOption}>
            {ageOption} {ageOption === 1 ? 'year' : 'years'}
          </MenuItem>
        ))}
      </Select>
      <IconButton
        size={isMobile ? 'medium' : 'small'}
        onClick={onRemove}
        sx={{
          color: 'text.secondary',
          '&:hover': {
            backgroundColor: 'rgba(211, 47, 47, 0.08)',
            color: 'error.main',
          },
        }}
      >
        <Close sx={{ fontSize: isMobile ? '1.125rem' : '1rem' }} />
      </IconButton>
    </Box>
  );
};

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
  variant = 'desktop',
}) => {
  const isMobile = variant === 'mobile';
  const maxAdults = 6;
  const maxChildren = 4;
  const totalGuests = room.adults + room.children.length;
  const canAddAdult = totalGuests < maxGuestsPerRoom && room.adults < maxAdults;
  const canAddChild = totalGuests < maxGuestsPerRoom && room.children.length < maxChildren;
  const canRemoveAdult = room.adults > 1;

  return (
    <Paper
      elevation={0}
      sx={{
        p: isMobile ? 2.5 : 2,
        mb: isMobile ? 2.5 : 2,
        borderRadius: isMobile ? 2 : 1.5,
        border: isMobile ? '1.5px solid' : '1px solid',
        borderColor: 'rgba(0, 0, 0, 0.08)',
        backgroundColor: '#fafbfc',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: isMobile ? 2.5 : 2 }}>
        <Typography
          variant={isMobile ? 'subtitle1' : 'subtitle2'}
          sx={{
            fontSize: isMobile ? '1rem' : '0.875rem',
            fontWeight: 600,
            color: isMobile ? 'text.primary' : 'text.secondary',
          }}
        >
          Room {roomIndex + 1}
        </Typography>
        {canRemove && (
          <Button
            size="small"
            onClick={onRemoveRoom}
            sx={{
              minWidth: 'auto',
              px: isMobile ? 2 : 1.5,
              py: isMobile ? 0.75 : 0.5,
              fontSize: isMobile ? '0.8125rem' : '0.75rem',
              fontWeight: isMobile ? 600 : 500,
              color: 'error.main',
              textTransform: 'none',
              borderRadius: isMobile ? 1.5 : 1,
              '&:hover': {
                backgroundColor: 'rgba(211, 47, 47, 0.08)',
              },
            }}
          >
            Remove
          </Button>
        )}
      </Box>

      <Counter
        label="Adults"
        caption="Ages 18 or above"
        value={room.adults}
        onIncrement={() => onAdultsChange(1)}
        onDecrement={() => onAdultsChange(-1)}
        disabled={{ increment: !canAddAdult, decrement: !canRemoveAdult }}
        icon={<People sx={{ fontSize: isMobile ? '1.25rem' : '1.125rem', color: isMobile ? 'text.secondary' : 'text.disabled' }} />}
        variant={variant}
      />

      <Counter
        label="Children"
        caption="Ages 0-17"
        value={room.children.length}
        onIncrement={onAddChild}
        onDecrement={() => onRemoveChild(room.children.length - 1)}
        disabled={{ increment: !canAddChild, decrement: room.children.length === 0 }}
        icon={<ChildCare sx={{ fontSize: isMobile ? '1.125rem' : '1rem', color: isMobile ? 'text.secondary' : 'text.disabled' }} />}
        variant={variant}
      />

      {room.children.length > 0 && (
        <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: isMobile ? 0 : 1.5 }}>
          {room.children.map((age, childIndex) => (
            <ChildAgeSelector
              key={childIndex}
              age={age}
              childIndex={childIndex}
              maxChildAge={maxChildAge}
              onAgeChange={age => onChildAgeChange(childIndex, age)}
              onRemove={() => onRemoveChild(childIndex)}
              variant={variant}
            />
          ))}
        </Box>
      )}
    </Paper>
  );
};

export const OccupancyPickerContent: React.FC<OccupancyPickerContentProps> = ({
  occupancy,
  onOccupancyChange,
  maxRooms = 5,
  maxGuestsPerRoom = 10,
  maxChildAge = 17,
  variant = 'desktop',
}) => {
  const isMobile = variant === 'mobile';
  const maxAdults = 6;
  const maxChildren = 4;

  const updateRoom = (roomIndex: number, updates: Partial<RoomOccupancy>) => {
    const newConfig = [...occupancy];
    newConfig[roomIndex] = { ...newConfig[roomIndex], ...updates };
    onOccupancyChange(newConfig);
  };

  const changeAdults = (roomIndex: number, delta: number) => {
    const room = occupancy[roomIndex];
    const totalGuests = room.adults + room.children.length;
    const newAdults = room.adults + delta;

    if (newAdults < 1 || newAdults > maxAdults) return;
    if (delta > 0 && totalGuests >= maxGuestsPerRoom) return;

    updateRoom(roomIndex, { adults: newAdults });
  };

  const addChild = (roomIndex: number) => {
    const room = occupancy[roomIndex];
    const totalGuests = room.adults + room.children.length;

    if (totalGuests < maxGuestsPerRoom && room.children.length < maxChildren) {
      updateRoom(roomIndex, { children: [...room.children, 0] });
    }
  };

  const removeChild = (roomIndex: number, childIndex: number) => {
    const room = occupancy[roomIndex];
    const newChildren = room.children.filter((_, i) => i !== childIndex);
    updateRoom(roomIndex, { children: newChildren });
  };

  const updateChildAge = (roomIndex: number, childIndex: number, age: number) => {
    const room = occupancy[roomIndex];
    const newChildren = [...room.children];
    newChildren[childIndex] = age;
    updateRoom(roomIndex, { children: newChildren });
  };

  const addRoom = () => {
    if (occupancy.length < maxRooms) {
      onOccupancyChange([...occupancy, { adults: 2, children: [] }]);
    }
  };

  const removeRoom = (roomIndex: number) => {
    if (occupancy.length > 1) {
      onOccupancyChange(occupancy.filter((_, i) => i !== roomIndex));
    }
  };

  return (
    <>
      {occupancy.map((room, roomIndex) => (
        <RoomCard
          key={roomIndex}
          room={room}
          roomIndex={roomIndex}
          canRemove={occupancy.length > 1}
          maxGuestsPerRoom={maxGuestsPerRoom}
          maxChildAge={maxChildAge}
          onAdultsChange={delta => changeAdults(roomIndex, delta)}
          onAddChild={() => addChild(roomIndex)}
          onRemoveChild={childIndex => removeChild(roomIndex, childIndex)}
          onChildAgeChange={(childIndex, age) => updateChildAge(roomIndex, childIndex, age)}
          onRemoveRoom={() => removeRoom(roomIndex)}
          variant={variant}
        />
      ))}

      {/* Add Room Button */}
      {occupancy.length < maxRooms && (
        <Button
          fullWidth
          variant="outlined"
          onClick={addRoom}
          startIcon={<Add />}
          sx={{
            py: isMobile ? 1.5 : 1.25,
            borderColor: 'rgba(0, 0, 0, 0.15)',
            borderWidth: isMobile ? '1.5px' : '1px',
            color: isMobile ? 'text.primary' : 'text.secondary',
            fontWeight: isMobile ? 600 : 500,
            fontSize: isMobile ? '0.9375rem' : '0.875rem',
            textTransform: 'none',
            borderRadius: isMobile ? 2 : 1.5,
            mb: isMobile ? 2.5 : 0,
            '&:hover': {
              borderColor: 'primary.main',
              backgroundColor: isMobile ? 'rgba(25, 118, 210, 0.04)' : 'rgba(0, 0, 0, 0.02)',
              borderWidth: isMobile ? '1.5px' : '1px',
            },
          }}
        >
          Add Another Room
        </Button>
      )}
    </>
  );
};
