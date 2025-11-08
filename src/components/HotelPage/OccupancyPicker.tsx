import React, { useState } from 'react';
import { Box, Typography, Paper, IconButton, Button, Popover, Select, MenuItem, Divider, useMediaQuery, useTheme } from '@mui/material';
import { People, ChildCare, Add, Remove, Close, ExpandMore } from '@mui/icons-material';
import { RoomOccupancy, RoomOccupancyConfig } from '../../types/general';
import { useSearch } from '../../context/SearchContext';

interface OccupancyPickerProps {
  maxRooms?: number;
  maxAdultsPerRoom?: number;
  maxChildrenPerRoom?: number;
  maxChildAge?: number;
}

/**
 * OccupancyPicker - A complete room occupancy selector
 * Allows users to configure multiple rooms with adults and children
 * Now uses SearchContext for global state management
 */
export const OccupancyPicker: React.FC<OccupancyPickerProps> = ({
  maxRooms = 5,
  maxAdultsPerRoom = 10,
  maxChildrenPerRoom = 6,
  maxChildAge = 17,
}) => {
  const { occupancy: value, setOccupancy: onChange } = useSearch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  const totalAdults = value.reduce((sum, room) => sum + room.adults, 0);
  const totalChildren = value.reduce((sum, room) => sum + room.children.length, 0);

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const updateRoom = (roomIndex: number, updates: Partial<RoomOccupancy>) => {
    const newConfig = [...value];
    newConfig[roomIndex] = { ...newConfig[roomIndex], ...updates };
    onChange(newConfig);
  };

  const changeAdults = (roomIndex: number, delta: number) => {
    const room = value[roomIndex];
    const newAdults = Math.max(1, Math.min(maxAdultsPerRoom, room.adults + delta));
    updateRoom(roomIndex, { adults: newAdults });
  };

  const addChild = (roomIndex: number) => {
    const room = value[roomIndex];
    if (room.children.length < maxChildrenPerRoom) {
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

  const getSummaryText = () => {
    const parts = [`${value.length} ${value.length === 1 ? 'Room' : 'Rooms'}`];
    parts.push(`${totalAdults} ${totalAdults === 1 ? 'Adult' : 'Adults'}`);
    if (totalChildren > 0) {
      parts.push(`${totalChildren} ${totalChildren === 1 ? 'Child' : 'Children'}`);
    }
    return parts.join(', ');
  };

  return (
    <>
      {/* Trigger Button */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: 2,
          border: '1px solid',
          borderColor: open ? 'primary.main' : 'rgba(0, 0, 0, 0.08)',
          backgroundColor: '#fafbfc',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          '&:hover': {
            borderColor: 'rgba(0, 0, 0, 0.2)',
            backgroundColor: '#f5f6f7',
          },
        }}
        onClick={handleOpen}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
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
            <Typography
              variant="body1"
              sx={{
                mt: 0.5,
                fontSize: '0.9375rem',
                fontWeight: 500,
                color: 'text.primary',
              }}
            >
              {getSummaryText()}
            </Typography>
          </Box>
          <ExpandMore
            sx={{
              color: 'text.disabled',
              transition: 'transform 0.2s ease',
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          />
        </Box>
      </Paper>

      {/* Popover with room configuration */}
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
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
          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mb: 2.5,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontSize: '1.125rem',
                fontWeight: 600,
                color: 'text.primary',
              }}
            >
              Select Rooms & Guests
            </Typography>
            <IconButton
              size="small"
              onClick={handleClose}
              sx={{
                color: 'text.disabled',
                '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
              }}
            >
              <Close fontSize="small" />
            </IconButton>
          </Box>

          {/* Rooms List */}
          <Box sx={{ maxHeight: isMobile ? 'calc(85vh - 180px)' : '450px', overflowY: 'auto' }}>
            {value.map((room, roomIndex) => (
              <Paper
                key={roomIndex}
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
                {/* Room Header */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 2,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      color: 'text.secondary',
                    }}
                  >
                    Room {roomIndex + 1}
                  </Typography>
                  {value.length > 1 && (
                    <Button
                      size="small"
                      onClick={() => removeRoom(roomIndex)}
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

                {/* Adults Counter */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 2,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <People sx={{ fontSize: '1.125rem', color: 'text.disabled' }} />
                    <Typography variant="body2" sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                      Adults
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton
                      size="small"
                      onClick={() => changeAdults(roomIndex, -1)}
                      disabled={room.adults <= 1}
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
                    <Typography
                      variant="body2"
                      sx={{
                        minWidth: '32px',
                        textAlign: 'center',
                        fontSize: '0.9375rem',
                        fontWeight: 500,
                      }}
                    >
                      {room.adults}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => changeAdults(roomIndex, 1)}
                      disabled={room.adults >= maxAdultsPerRoom}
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

                {/* Children Counter */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: room.children.length > 0 ? 2 : 0,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ChildCare sx={{ fontSize: '1rem', color: 'text.disabled' }} />
                    <Typography variant="body2" sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                      Children
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton
                      size="small"
                      onClick={() => removeChild(roomIndex, room.children.length - 1)}
                      disabled={room.children.length === 0}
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
                    <Typography
                      variant="body2"
                      sx={{
                        minWidth: '32px',
                        textAlign: 'center',
                        fontSize: '0.9375rem',
                        fontWeight: 500,
                      }}
                    >
                      {room.children.length}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => addChild(roomIndex)}
                      disabled={room.children.length >= maxChildrenPerRoom}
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

                {/* Children Age Selectors */}
                {room.children.length > 0 && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {room.children.map((age, childIndex) => (
                      <Box
                        key={childIndex}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.5,
                          pl: 4,
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            fontSize: '0.75rem',
                            color: 'text.disabled',
                            minWidth: '60px',
                          }}
                        >
                          Child {childIndex + 1} age
                        </Typography>
                        <Select
                          value={age}
                          onChange={e => updateChildAge(roomIndex, childIndex, Number(e.target.value))}
                          size="small"
                          sx={{
                            flex: 1,
                            backgroundColor: 'white',
                            fontSize: '0.875rem',
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'rgba(0, 0, 0, 0.12)',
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
                          size="small"
                          onClick={() => removeChild(roomIndex, childIndex)}
                          sx={{
                            color: 'text.disabled',
                            '&:hover': {
                              backgroundColor: 'rgba(0, 0, 0, 0.04)',
                              color: 'error.main',
                            },
                          }}
                        >
                          <Close sx={{ fontSize: '1rem' }} />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                )}
              </Paper>
            ))}
          </Box>

          {/* Add Room Button */}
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
                  '&:hover': {
                    borderColor: 'primary.main',
                    backgroundColor: 'rgba(0, 0, 0, 0.02)',
                  },
                }}
              >
                Add Another Room
              </Button>
            </>
          )}

          {/* Done Button */}
          <Button
            fullWidth
            variant="contained"
            onClick={handleClose}
            sx={{
              mt: 2,
              py: 1.25,
              fontWeight: 500,
              textTransform: 'none',
              boxShadow: 'none',
              '&:hover': {
                boxShadow: 'none',
              },
            }}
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
