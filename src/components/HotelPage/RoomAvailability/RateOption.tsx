import React, { useState } from 'react';
import { Box, Typography, Button, useTheme, Tooltip } from '@mui/material';
import { Bed, Utensils, Shield, Clock, Sparkles, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import BedQuestionIcon from '../../shared/BedQuestionIcon';

import { CancellationPolicyDto } from '../../../types/RoomAvailabilityDto';

interface RateOptionProps {
  bedding?: string;
  showMeal?: string;
  noChildMeal?: boolean;
  allotment: number;
  freeCancellation: boolean;
  cancellationPolicy: CancellationPolicyDto;
  price: string;
  onBook: () => void;
  isDisabled?: boolean;
  index?: number;
}

export const RateOption: React.FC<RateOptionProps> = React.memo(
  ({ bedding, showMeal, noChildMeal, allotment, freeCancellation, cancellationPolicy, price, onBook, isDisabled, index = 0 }) => {
    const [isHovered, setIsHovered] = useState(false);
    const isLowAvailability = allotment <= 3;
    const isVeryLowAvailability = allotment <= 2;
    const theme = useTheme();

    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.05, ease: [0.22, 0.61, 0.36, 1] }}
      >
        <Box
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          sx={{
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr auto' },
            gap: { xs: 2.5, sm: 3 },
            p: { xs: 2.5, md: 3 },
            backgroundColor: '#ffffff',
            borderRadius: 2.5,
            border: '1.5px solid',
            borderColor: isHovered ? '#d4d4d8' : '#e4e4e7',
            boxShadow: isHovered ? '0 4px 16px rgba(0, 0, 0, 0.06)' : '0 1px 3px rgba(0, 0, 0, 0.02)',
            transition: 'all 0.3s cubic-bezier(0.22, 0.61, 0.36, 1)',
            overflow: 'hidden',
          }}
        >
          {/* Left: Details */}
          <Box>
            {/* Bedding */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 2.5 }}>
              {bedding ? (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 32,
                    height: 32,
                    backgroundColor: '#fafafa',
                    borderRadius: 1.5,
                    border: '1px solid #e4e4e7',
                  }}
                >
                  <Bed size={16} style={{ color: '#52525b', strokeWidth: 2 }} />
                </Box>
              ) : (
                <BedQuestionIcon size="small" />
              )}
              <Typography
                sx={{
                  fontWeight: 600,
                  color: '#18181b',
                  fontSize: '0.9375rem',
                  letterSpacing: '-0.01em',
                  textTransform: 'capitalize',
                }}
              >
                {bedding || 'Various bed types'}
              </Typography>
            </Box>

            {/* Value Props & Features */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, alignItems: 'center', mb: 2 }}>
              {freeCancellation && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.75,
                      px: 1,
                      py: 0.5,
                      borderRadius: 1.5,
                      border: t => `1px solid ${t.palette.divider}`,
                    }}
                  >
                    <Shield size={14} style={{ color: theme.palette.deal.main, strokeWidth: 2.5 }} />
                    <Typography
                      sx={{
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        color: theme.palette.text.secondary,
                        letterSpacing: '-0.005em',
                      }}
                    >
                      Free cancellation
                    </Typography>
                  </Box>
                </motion.div>
              )}

              {showMeal && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.15 }}
                >
                  <Tooltip
                    title={noChildMeal ? 'Child meals not included' : ''}
                    arrow
                    placement="top"
                    disableHoverListener={!noChildMeal}
                  >
                    <Box
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.75,
                        px: 1,
                        py: 0.5,
                        borderRadius: 1.5,
                        border: t => `1px solid ${t.palette.divider}`,
                        cursor: noChildMeal ? 'pointer' : 'default',
                      }}
                    >
                      <Utensils size={13} style={{ color: theme.palette.deal.main, strokeWidth: 2.5 }} />
                      <Typography
                        sx={{
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          letterSpacing: '-0.005em',
                          color: theme.palette.text.secondary,
                        }}
                      >
                        {showMeal}
                      </Typography>
                      {noChildMeal && (
                        <AlertCircle size={13} style={{ color: '#f59e0b', strokeWidth: 2.5 }} />
                      )}
                    </Box>
                  </Tooltip>
                </motion.div>
              )}
            </Box>

            {/* Cancellation Policy */}
            {cancellationPolicy.freeCancellationBefore && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
                <Clock size={14} style={{ color: '#71717a', strokeWidth: 2 }} />
                <Typography
                  sx={{
                    fontSize: '0.8125rem',
                    color: '#52525b',
                    fontWeight: 500,
                    letterSpacing: '-0.005em',
                  }}
                >
                  Free cancellation until{' '}
                  <Box component="span" sx={{ fontWeight: 600, color: '#18181b' }}>
                    {new Date(cancellationPolicy.freeCancellationBefore).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, // User's timezone
                      timeZoneName: 'shortGeneric',
                    })}
                  </Box>
                </Typography>
              </Box>
            )}
          </Box>

          {/* Right: Price & CTA */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'row', sm: 'column' },
              alignItems: { xs: 'center', sm: 'flex-end' },
              justifyContent: { xs: 'space-between', sm: 'space-between' },
              gap: { xs: 2, sm: 2.5 },
            }}
          >
            {/* Price */}
            <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
              <Typography
                sx={{
                  fontSize: '0.6875rem',
                  color: '#71717a',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  mb: 0.5,
                }}
              >
                Total Price
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 0.75,
                  justifyContent: { xs: 'flex-start', sm: 'flex-end' },
                }}
              >
                <Typography
                  sx={{
                    fontSize: '0.75rem',
                    color: '#a1a1aa',
                    fontWeight: 600,
                    letterSpacing: '0.03em',
                  }}
                >
                  €
                </Typography>
                <Typography
                  sx={{
                    fontSize: { xs: '1.5rem', sm: '2rem' },
                    fontWeight: 700,
                    color: '#09090b',
                    lineHeight: 1,
                    letterSpacing: '-0.03em',
                  }}
                >
                  {Number(price) ?? price}
                </Typography>
              </Box>
              <Typography
                sx={{
                  color: '#a1a1aa',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  mt: 0.5,
                }}
              >
                Including taxes and fees
              </Typography>
            </Box>

            {/* Book Button */}
            <motion.div
              whileHover={{ scale: isDisabled ? 1 : 1.02 }}
              whileTap={{ scale: isDisabled ? 1 : 0.98 }}
              transition={{ duration: 0.15 }}
            >
              <Button
                variant="contained"
                size="large"
                onClick={onBook}
                disabled={isDisabled}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: { xs: '0.9375rem', sm: '1rem' },
                  px: { xs: 4, sm: 5 },
                  py: { xs: 1.5, sm: 1.75 },
                  borderRadius: 2,
                  minWidth: { xs: 120, sm: 140 },
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
                  letterSpacing: '-0.01em',
                  transition: 'all 0.25s cubic-bezier(0.22, 0.61, 0.36, 1)',
                  '&:hover': {
                    backgroundColor: '#27272a',
                    boxShadow: '0 6px 20px rgba(0, 0, 0, 0.18)',
                    transform: 'translateY(-2px)',
                  },
                  '&:active': {
                    transform: 'translateY(0)',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
                  },
                  '&:disabled': {
                    backgroundColor: '#e4e4e7',
                    color: '#a1a1aa',
                    boxShadow: 'none',
                  },
                }}
              >
                Reserve
              </Button>
            </motion.div>
          </Box>
        </Box>
      </motion.div>
    );
  },
);

RateOption.displayName = 'RateOption';
