// RateSelectionList.js
import React from 'react';
import {
    List,
    ListItemButton,
    ListItemIcon,
    Typography,
    Box,
    Chip,
    AccordionSummary,
    AccordionDetails,
    Accordion,
    Stack,
} from '@mui/material';
import { Cancel, CheckCircle, ChildCare, ExpandMore, Hotel, LocalOffer, Person } from '@mui/icons-material';
import { ApiCancellationPolicy, ApiRate } from '../../types/booking-api';
import { formatCurrency } from '../HotelCard/utils';

const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

// Policy display component
const PolicyDisplay = ({ policy, currency }: { policy: ApiCancellationPolicy; currency: string }) => {
    const hasPenalty =
        parseFloat(policy.amount) > 0 || parseFloat(policy.percent) > 0 || parseFloat(policy.numberOfNights) > 0;

    if (!hasPenalty) {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', color: 'success.main', mt: 0.5 }}>
                <CheckCircle fontSize="small" sx={{ mr: 0.5 }} />
                <Typography variant="caption" fontWeight="medium">
                    Free cancellation until {formatDate(policy.from)}
                </Typography>
            </Box>
        );
    }

    let penaltyText = '';
    if (parseFloat(policy.percent) > 0) {
        penaltyText = `${policy.percent}% of booking`;
    } else if (parseFloat(policy.amount) > 0) {
        penaltyText = formatCurrency(parseFloat(policy.amount), currency);
    } else if (parseFloat(policy.numberOfNights) > 0) {
        penaltyText = `${policy.numberOfNights} night${parseFloat(policy.numberOfNights) > 1 ? 's' : ''}`;
    }

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', color: 'warning.main', mt: 0.5 }}>
            <Cancel fontSize="small" sx={{ mr: 0.5 }} />
            <Typography variant="caption" fontWeight="medium">
                {penaltyText} penalty after {formatDate(policy.from)}
            </Typography>
        </Box>
    );
};

const RateItem = ({
    rate,
    isSelected,
    onClick,
    currency,
}: {
    rate: ApiRate;
    isSelected: boolean;
    onClick: (rate: ApiRate) => void;
    currency: string;
}) => {
    const hasPromotions = rate.promotions && rate.promotions.length > 0;
    const hasCancellationPolicies = rate.cancellationPolicies && rate.cancellationPolicies.length > 0;

    return (
        <ListItemButton
            key={rate.rateKey}
            selected={isSelected}
            onClick={() => onClick(rate)}
            sx={{
                display: 'flex',
                borderTop: '1px solid',
                borderColor: 'divider',
                p: 2.5,
                alignItems: 'flex-start',
                flexDirection: 'column',
                backgroundColor: isSelected ? 'action.selected' : 'background.paper',
                boxShadow: 0,
                transition: 'all 0.2s ease',
                
            }}
        >
            <Box sx={{ display: 'flex', width: '100%', alignItems: 'flex-start', gap: 2 }}>
                <ListItemIcon sx={{ minWidth: 36, mt: 0.5 }}>
                    <CheckCircle color={isSelected ? 'primary' : 'disabled'} fontSize="small" />
                </ListItemIcon>

                <Box flexGrow={1} sx={{ minWidth: 0 }}>
                    <Typography
                        variant="subtitle2"
                        fontWeight="bold"
                        color={isSelected ? 'primary.main' : 'text.primary'}
                        noWrap
                    >
                        {rate.boardName}
                    </Typography>

                    {/* Room and guest information */}
                    <Stack direction="row" spacing={1.5} sx={{ mt: 1, flexWrap: 'wrap', rowGap: 0.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Hotel sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="caption" color="text.secondary">
                                {rate.rooms} room{rate.rooms > 1 ? 's' : ''}
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Person sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="caption" color="text.secondary">
                                {rate.adults} adult{rate.adults > 1 ? 's' : ''}
                            </Typography>
                        </Box>
                        {rate.children > 0 && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <ChildCare sx={{ fontSize: 14, color: 'text.secondary' }} />
                                <Typography variant="caption" color="text.secondary">
                                    {rate.children} child{rate.children > 1 ? 'ren' : ''}
                                </Typography>
                            </Box>
                        )}
                    </Stack>

                    {/* Rate comment if available */}
                    {rate.rateComments && (
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, lineHeight: 1.4 }}>
                            {rate.rateComments}
                        </Typography>
                    )}

                    {/* Discount chip */}
                    {rate.discount && (
                        <Chip
                            icon={<LocalOffer fontSize="small" />}
                            label={`Save ${rate.discount}%`}
                            size="small"
                            color="success"
                            sx={{ mt: 1, mb: 1 }}
                        />
                    )}

                    {/* Promotions */}
                    {hasPromotions && (
                        <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {rate.promotions.map((promo, idx) => (
                                <Chip key={idx} label={promo.name} size="small" variant="outlined" color="info" />
                            ))}
                        </Box>
                    )}
                </Box>

                <Box textAlign="right" sx={{ flexShrink: 0, ml: 2 }}>
                    {/* Strikethrough old price, if there's a discount */}
                    {rate.discount && (
                        <Typography
                            variant="caption"
                            color="text.disabled"
                            sx={{ textDecoration: 'line-through', display: 'block', fontWeight: 500 }}
                        >
                            {formatCurrency(parseFloat(rate.net) * 1.15, currency)}
                        </Typography>
                    )}
                    <Typography
                        variant="h6"
                        fontWeight={600}
                        color={isSelected ? 'primary.main' : 'text.primary'}
                        sx={{ lineHeight: 1.2 }}
                    >
                        {formatCurrency(parseFloat(rate.net), currency)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.25 }}>
                        total for stay
                    </Typography>
                </Box>
            </Box>

            {/* Cancellation policies */}
            {hasCancellationPolicies && (
                <Accordion
                    disableGutters
                    elevation={0}
                    sx={{
                        width: '100%',
                        mt: 2,
                        backgroundColor: 'transparent',
                        '&:before': { display: 'none' },
                        '&.Mui-expanded': {
                            mt: 2,
                        },
                    }}
                >
                    <AccordionSummary
                        expandIcon={<ExpandMore fontSize="small" />}
                        sx={{
                            minHeight: 36,
                            px: 0,
                            '& .MuiAccordionSummary-content': {
                                margin: 0,
                            },
                        }}
                    >
                        <Typography variant="caption" fontWeight="medium" color="text.secondary">
                            Cancellation Policy
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ p: 0, pt: 1 }}>
                        {rate.cancellationPolicies.map((policy, idx) => (
                            <PolicyDisplay policy={policy} key={idx} currency={currency} />
                        ))}
                    </AccordionDetails>
                </Accordion>
            )}
        </ListItemButton>
    );
};

const RateSelectionList = ({
    rates,
    selectedRate,
    onRateSelect,
    currency,
}: {
    rates: ApiRate[];
    selectedRate: ApiRate | undefined;
    onRateSelect: (rate: ApiRate) => void;
    currency: string;
}) => {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <List sx={{ height: 'auto', backgroundColor: t => t.palette.background.default, m: 0, p: 0 }}>
                {rates.map((rate, idx) => (
                    <RateItem
                        key={idx}
                        rate={rate}
                        isSelected={selectedRate?.rateKey === rate.rateKey}
                        onClick={onRateSelect}
                        currency={currency}
                    />
                ))}
            </List>
        </Box>
    );
};

export default RateSelectionList;
