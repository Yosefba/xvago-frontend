import { memo, useState } from 'react';
import { Drawer } from 'vaul';
import { Box, Typography, Button, Badge, IconButton, Divider, Fab } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ClearIcon from '@mui/icons-material/Clear';
import { HotelFilters, AvailableFilters } from '../../types/searchResultDto';
import { HotelNameFilter } from './HotelNameFilter';
import { PriceRangeFilter } from './PriceRangeFilter';
import { StarRatingFilter } from './StarRatingFilter';
import { PropertyTypeFilter } from './PropertyTypeFilter';
import { MealPlanFilter } from './MealPlanFilter';
import { AmenitiesFilter } from './AmenitiesFilter';
import { FreeCancellationFilter } from './FreeCancellationFilter';
import { Filter } from 'lucide-react';

interface MobileFilterDrawerProps {
  filters: HotelFilters;
  availableFilters: AvailableFilters | null;
  loadingFilters: boolean;
  applyingFilters: boolean;
  activeFilterCount: number;
  hasFilters: boolean;
  onFilterChange: <K extends keyof HotelFilters>(key: K, value: HotelFilters[K]) => void;
  onClearFilters: () => void;
}

export const MobileFilterDrawer = memo(function MobileFilterDrawer({
  filters,
  availableFilters,
  loadingFilters,
  applyingFilters,
  activeFilterCount,
  hasFilters,
  onFilterChange,
  onClearFilters,
}: MobileFilterDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating Action Button */}
      <Fab
        aria-label="filters"
        onClick={() => setIsOpen(true)}
        sx={{
          backgroundColor: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(8px)',
          border: t => `1px solid ${t.palette.grey[200]}`,
          position: 'fixed',
          bottom: 16,
          right: 16,
          zIndex: 1300,
          transition: 'all 0.2s ease-in-out',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
          '&:hover': {
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.16)',
          },
        }}
      >
        <Badge badgeContent={activeFilterCount} color="error">
          <Filter />
        </Badge>
      </Fab>

      {/* Drawer */}
      <Drawer.Root open={isOpen} onOpenChange={setIsOpen} dismissible shouldScaleBackground autoFocus>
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
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#ffffff',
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
                  width: 40,
                  height: 4,
                  borderRadius: 2,
                  bgcolor: 'rgba(0, 0, 0, 0.12)',
                }}
              />
            </Box>

            {/* Header */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 3,
                pb: 2,
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Filter />
                <Drawer.Title asChild>
                  <Typography variant="h6" fontWeight={600}>
                    Filters
                  </Typography>
                </Drawer.Title>
                {activeFilterCount > 0 && (
                  <Badge
                    badgeContent={activeFilterCount}
                    color="primary"
                    sx={{
                      '& .MuiBadge-badge': {
                        position: 'relative',
                        transform: 'none',
                      },
                    }}
                  />
                )}
              </Box>

              <Box sx={{ display: 'flex', gap: 1 }}>
                {hasFilters && (
                  <Button
                    size="small"
                    onClick={onClearFilters}
                    startIcon={<ClearIcon />}
                    sx={{
                      color: 'text.secondary',
                      '&:hover': {
                        bgcolor: 'action.hover',
                      },
                    }}
                  >
                    Clear
                  </Button>
                )}
                <IconButton
                  size="small"
                  onClick={() => setIsOpen(false)}
                  sx={{
                    color: 'text.secondary',
                  }}
                >
                  <CloseIcon />
                </IconButton>
              </Box>
            </Box>

            {/* Scrollable Filter Content */}
            <Box
              sx={{
                flex: 1,
                overflowY: 'auto',
                px: 3,
                py: 2,
                // Smooth scrolling
                WebkitOverflowScrolling: 'touch',
                // Hide scrollbar but keep functionality
                '&::-webkit-scrollbar': {
                  width: '6px',
                },
                '&::-webkit-scrollbar-track': {
                  bgcolor: 'transparent',
                },
                '&::-webkit-scrollbar-thumb': {
                  bgcolor: 'rgba(0, 0, 0, 0.12)',
                  borderRadius: '3px',
                  '&:hover': {
                    bgcolor: 'rgba(0, 0, 0, 0.18)',
                  },
                },
              }}
            >
              {availableFilters ? (
                <>
                  {/* Hotel Name Search */}
                  <HotelNameFilter filters={filters} onFilterChange={onFilterChange} />
                  <Divider sx={{ my: 3 }} />

                  {/* Property Type */}
                  {availableFilters.kinds.length > 0 && (
                    <>
                      <PropertyTypeFilter filters={filters} availableKinds={availableFilters.kinds} onFilterChange={onFilterChange} />
                      <Divider sx={{ my: 3 }} />
                    </>
                  )}

                  {/* Star Rating */}
                  {availableFilters.starRatings.length > 0 && (
                    <>
                      <StarRatingFilter filters={filters} availableRatings={availableFilters.starRatings} onFilterChange={onFilterChange} />
                      <Divider sx={{ my: 3 }} />
                    </>
                  )}

                  {/* Price Range */}
                  {availableFilters.priceRange && (
                    <>
                      <PriceRangeFilter
                        filters={filters}
                        minPrice={availableFilters.priceRange.min}
                        maxPrice={availableFilters.priceRange.max}
                        onFilterChange={onFilterChange}
                      />
                      <Divider sx={{ my: 3 }} />
                    </>
                  )}

                  {/* Free Cancellation */}
                  <FreeCancellationFilter filters={filters} onFilterChange={onFilterChange} />
                  <Divider sx={{ my: 3 }} />

                  {/* Meal Plans */}
                  {availableFilters.mealPlans.length > 0 && (
                    <>
                      <MealPlanFilter filters={filters} availableMealPlans={availableFilters.mealPlans} onFilterChange={onFilterChange} />
                      <Divider sx={{ my: 3 }} />
                    </>
                  )}

                  {/* Amenities */}
                  {availableFilters.features.length > 0 && (
                    <>
                      <AmenitiesFilter filters={filters} availableFeatures={availableFilters.features} onFilterChange={onFilterChange} />
                    </>
                  )}
                </>
              ) : (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <Typography variant="body2" color="text.secondary">
                    No filters available
                  </Typography>
                </Box>
              )}

              {/* Bottom padding for safe scrolling */}
              <Box sx={{ height: 24 }} />
            </Box>

            {/* Footer with Apply Button */}
            <Box
              sx={{
                borderTop: '1px solid',
                borderColor: 'divider',
                p: 2,
                bgcolor: 'background.paper',
                boxShadow: '0 -4px 12px rgba(0, 0, 0, 0.05)',
              }}
            >
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={() => setIsOpen(false)}
                disabled={applyingFilters}
                sx={{
                  borderRadius: 2,
                  py: 1.5,
                  textTransform: 'none',
                  fontWeight: 600,
                  boxShadow: 'none',
                  '&:hover': {
                    boxShadow: 'none',
                  },
                }}
              >
                {applyingFilters ? 'Applying...' : `Show Results${activeFilterCount > 0 ? ` (${activeFilterCount} active)` : ''}`}
              </Button>
            </Box>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </>
  );
});
