import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Box,
  TextField,
  Typography,
  InputAdornment,
  Paper,
  useTheme,
  useMediaQuery,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Divider,
  IconButton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import PublicIcon from '@mui/icons-material/Public';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Drawer } from 'vaul';
import { motion, AnimatePresence } from 'framer-motion';
import countries from 'i18n-iso-countries';
import enLocale from 'i18n-iso-countries/langs/en.json';

// Register locale
countries.registerLocale(enLocale);

// Common nationalities that appear at the top
const COMMON_COUNTRY_CODES = [
  'US',
  'GB',
  'CA',
  'AU',
  'DE',
  'FR',
  'ES',
  'IT',
  'NL',
  'BE',
  'CH',
  'AT',
  'SE',
  'NO',
  'DK',
  'FI',
  'IL',
  'AE',
  'SA',
  'IN',
  'CN',
  'JP',
  'KR',
  'SG',
];

interface NationalityPickerProps {
  value: string;
  onChange: (countryCode: string, countryName: string) => void;
  label?: string;
  error?: boolean;
  helperText?: string;
  required?: boolean;
}

export const NationalityPicker: React.FC<NationalityPickerProps> = ({
  value,
  onChange,
  label = 'Country/Region',
  error = false,
  helperText,
  required = false,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const desktopAnchorRef = useRef<HTMLDivElement>(null);

  // Get all countries and nationalities
  const allCountries = useMemo(() => {
    const countryObj = countries.getNames('en', { select: 'official' });
    return Object.entries(countryObj).map(([code, name]) => ({
      code,
      name,
    }));
  }, []);

  // Separate common and other countries
  const { commonCountries, otherCountries } = useMemo(() => {
    const common = COMMON_COUNTRY_CODES.map(code => allCountries.find(c => c.code === code)).filter(Boolean) as Array<{
      code: string;
      name: string;
    }>;

    const other = allCountries.filter(c => !COMMON_COUNTRY_CODES.includes(c.code)).sort((a, b) => a.name.localeCompare(b.name));

    return { commonCountries: common, otherCountries: other };
  }, [allCountries]);

  // Filter countries based on search
  const filteredCommon = useMemo(() => {
    if (!searchQuery) return commonCountries;
    const query = searchQuery.toLowerCase();
    return commonCountries.filter(c => c.name.toLowerCase().includes(query));
  }, [searchQuery, commonCountries]);

  const filteredOther = useMemo(() => {
    if (!searchQuery) return otherCountries;
    const query = searchQuery.toLowerCase();
    return otherCountries.filter(c => c.name.toLowerCase().includes(query));
  }, [searchQuery, otherCountries]);

  // Get selected country name
  const selectedCountryName = useMemo(() => {
    if (!value) return '';
    const country = allCountries.find(c => c.code === value);
    return country?.name || '';
  }, [value, allCountries]);

  // Auto-focus search input when opened
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  const handleSelect = (code: string, name: string) => {
    onChange(code, name);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleClose = () => {
    setIsOpen(false);
    setSearchQuery('');
  };

  const renderCountryItem = (country: { code: string; name: string }, index: number) => {
    const isSelected = country.code === value;

    return (
      <ListItem
        key={country.code}
        disablePadding
        sx={{
          borderBottom: isMobile ? `1px solid ${theme.palette.divider}` : 'none',
        }}
      >
        <ListItemButton
          onClick={() => handleSelect(country.code, country.name)}
          sx={{
            minHeight: isMobile ? 44 : 36,
            px: isMobile ? 2.5 : 2,
            py: isMobile ? 1.5 : 1,
            '&:hover': {
              backgroundColor: theme.palette.action.hover,
            },
            transition: 'background-color 0.2s ease',
          }}
        >
          <ListItemText
            primary={country.name}
            primaryTypographyProps={{
              sx: {
                fontSize: isMobile ? '1rem' : '0.875rem',
                fontWeight: isSelected ? 600 : 400,
                color: isSelected ? theme.palette.primary.main : theme.palette.text.primary,
              },
            }}
          />
          {isSelected && (
            <CheckIcon
              sx={{
                fontSize: isMobile ? 20 : 18,
                color: theme.palette.primary.main,
                ml: 1,
              }}
            />
          )}
        </ListItemButton>
      </ListItem>
    );
  };

  const renderSearchAndList = () => {
    const hasResults = filteredCommon.length > 0 || filteredOther.length > 0;

    return (
      <>
        {/* Search Input */}
        <Box
          sx={{
            px: isMobile ? 2.5 : 2,
            pt: isMobile ? 2.5 : 2,
            pb: isMobile ? 1.5 : 1,
            borderBottom: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.paper,
            position: 'sticky',
            top: 0,
            zIndex: 1,
          }}
        >
          <TextField
            inputRef={searchInputRef}
            fullWidth
            placeholder="Search countries..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            variant="outlined"
            size={isMobile ? 'medium' : 'small'}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: theme.palette.text.secondary }} />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                backgroundColor: theme.palette.background.default,
              },
            }}
          />
        </Box>

        {/* Country List */}
        <Box
          sx={{
            overflowY: 'auto',
            flex: 1,
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {!hasResults ? (
            <Box
              sx={{
                py: 8,
                px: 3,
                textAlign: 'center',
              }}
            >
              <PublicIcon
                sx={{
                  fontSize: 48,
                  color: theme.palette.text.disabled,
                  mb: 2,
                }}
              />
              <Typography
                variant="body1"
                sx={{
                  color: theme.palette.text.secondary,
                  fontWeight: 500,
                }}
              >
                No countries found
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: theme.palette.text.disabled,
                  mt: 0.5,
                }}
              >
                Try a different search term
              </Typography>
            </Box>
          ) : (
            <List disablePadding>
              {/* Common Countries Section */}
              {filteredCommon.length > 0 && (
                <>
                  <Box
                    sx={{
                      px: isMobile ? 2.5 : 2,
                      py: isMobile ? 1.5 : 1,
                      backgroundColor: theme.palette.background.default,
                      position: 'sticky',
                      top: 0,
                      zIndex: 1,
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 600,
                        color: theme.palette.text.secondary,
                        textTransform: 'uppercase',
                        letterSpacing: 0.5,
                      }}
                    >
                      Common
                    </Typography>
                  </Box>
                  {filteredCommon.map((country, index) => renderCountryItem(country, index))}

                  {filteredOther.length > 0 && <Divider sx={{ my: 1 }} />}
                </>
              )}

              {/* All Other Countries Section */}
              {filteredOther.length > 0 && (
                <>
                  {!searchQuery && (
                    <Box
                      sx={{
                        px: isMobile ? 2.5 : 2,
                        py: isMobile ? 1.5 : 1,
                        backgroundColor: theme.palette.background.default,
                        position: 'sticky',
                        top: 0,
                        zIndex: 1,
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 600,
                          color: theme.palette.text.secondary,
                          textTransform: 'uppercase',
                          letterSpacing: 0.5,
                        }}
                      >
                        All Countries
                      </Typography>
                    </Box>
                  )}
                  {filteredOther.map((country, index) => renderCountryItem(country, index))}
                </>
              )}
            </List>
          )}
        </Box>
      </>
    );
  };

  // Mobile View with Vaul Drawer
  const renderMobileView = () => (
    <Drawer.Root open={isOpen} onOpenChange={setIsOpen}>
      <Drawer.Trigger asChild>
        <TextField
          fullWidth
          label={label}
          value={selectedCountryName}
          onClick={() => setIsOpen(true)}
          slotProps={{
            input: {
              readOnly: true,
              sx: {
                cursor: 'pointer',
                alignItems: 'center',
              },
              endAdornment: (
                <InputAdornment position="end">
                  <ExpandMoreIcon sx={{ color: theme.palette.primary.main }} />
                </InputAdornment>
              ),
            },
          }}
          required={required}
          error={error}
          helperText={helperText}
          sx={{
            cursor: 'pointer',
            '& .MuiInputBase-input': {
              cursor: 'pointer',
              textAlign: 'start',
            },
          }}
        />
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: theme.zIndex.modal,
          }}
        />
        <Drawer.Content
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            top: 0,
            zIndex: theme.zIndex.modal + 1,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: theme.palette.background.paper,
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2.5,
              py: 2,
              borderBottom: `1px solid ${theme.palette.divider}`,
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                color: theme.palette.text.primary,
              }}
            >
              Select Country/Region
            </Typography>
            <IconButton
              onClick={handleClose}
              size="small"
              sx={{
                color: theme.palette.text.secondary,
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          {renderSearchAndList()}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );

  // Desktop View with Dropdown
  const renderDesktopView = () => (
    <>
      <TextField
        ref={desktopAnchorRef}
        fullWidth
        label={label}
        value={selectedCountryName}
        onClick={() => setIsOpen(true)}
        slotProps={{
          input: {
            readOnly: true,
            sx: { cursor: 'pointer' },
            endAdornment: (
              <InputAdornment position="end">
                <motion.div
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                  style={{ display: 'flex', alignItems: 'center' }}
                >
                  <ExpandMoreIcon sx={{ color: theme.palette.primary.main }} />
                </motion.div>
              </InputAdornment>
            ),
          },
        }}
        required={required}
        error={error}
        helperText={helperText}
        sx={{
          cursor: 'pointer',
          '& .MuiInputBase-input': {
            cursor: 'pointer',
          },
        }}
      />

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={handleClose}
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: theme.zIndex.modal - 1,
              }}
            />

            {/* Dropdown */}
            <Paper
              component={motion.div}
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              elevation={8}
              sx={{
                position: 'absolute',
                zIndex: theme.zIndex.modal,
                width: desktopAnchorRef.current?.offsetWidth || 400,
                maxHeight: 480,
                mt: 1,
                borderRadius: 2,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                boxShadow: theme.shadows[8],
              }}
            >
              {renderSearchAndList()}
            </Paper>
          </>
        )}
      </AnimatePresence>
    </>
  );

  return <Box sx={{ position: 'relative' }}>{isMobile ? renderMobileView() : renderDesktopView()}</Box>;
};
