import { ArrowForwardIos, FilterList } from '@mui/icons-material';
import { Box, Button, Typography, Stack } from '@mui/material';
import { memo } from 'react';

export interface DetailedButtonProps {
    /** Full path of the image hosted by Hotelbeds */
    photoPath: string;
    /** Click handler – opens the dialog */
    onOpen: () => void;
    /** Text displayed on the button */
    label: string;
    /** Check-in date string */
    checkIn: string;
    /** Check-out date string */
    checkOut: string;
}

/**
 * A small, accessible button that shows a circular preview image + label and dates.
 */
export const DetailedButton = memo(function DetailedButton({
    photoPath,
    onOpen,
    label,
    checkIn,
    checkOut,
}: DetailedButtonProps) {
    const imgSrc = `https://photos.hotelbeds.com/giata/bigger/${photoPath}`;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Button
                    variant="outlined"
                    size="small"
                    sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        borderColor: 'primary.main',
                        color: 'primary.main',
                        '&:hover': {
                            borderColor: 'primary.dark',
                            backgroundColor: 'primary.50',
                        },
                    }}
                >
                    <FilterList sx={{ fontSize: 16, mr: 0.5 }} />
                    Filters
                </Button>

                {/* Additional filter chips can be added here */}
                <Button
                    variant="outlined"
                    size="small"
                    sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        borderColor: 'divider',
                    }}
                >
                    Price
                </Button>
                <Button
                    variant="outlined"
                    size="small"
                    sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        borderColor: 'divider',
                    }}
                >
                    Dates
                </Button>
            </Box>

            {/* Main Button Component */}
            <Button
                variant="outlined"
                onClick={onOpen}
                sx={{
                    display: 'flex',
                    alignItems: 'stretch',
                    justifyContent: 'flex-start',
                    textTransform: 'none',
                    maxWidth: '300px',
                    padding: 0,
                    borderRadius: 2,
                    borderColor: t => t.palette.divider,
                    textAlign: 'left',
                    height: 100,
                    overflow: 'hidden',
                }}
            >
                <Box
                    component="img"
                    src={imgSrc}
                    alt={label}
                    sx={{
                        width: 120,
                        height: '100%',
                        objectFit: 'cover',
                    }}
                />

                <Box
                    sx={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        px: 1,
                        py: 1.5,
                    }}
                >
                    <Typography variant="body2" fontWeight="bold">
                        {label}
                    </Typography>

                    <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
                        <Box>
                            <Typography variant="caption" sx={{ display: 'block', opacity: 0.7 }}>
                                Check-in
                            </Typography>
                            <Typography variant="caption" fontWeight="medium">
                                {checkIn}
                            </Typography>
                        </Box>
                        <Box>
                            <Typography variant="caption" sx={{ display: 'block', opacity: 0.7 }}>
                                Check-out
                            </Typography>
                            <Typography variant="caption" fontWeight="medium">
                                {checkOut}
                            </Typography>
                        </Box>
                    </Stack>
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        flexShrink: 0,
                        alignItems: 'center',
                        justifyContent: 'center',
                        px: 2,
                        borderLeft: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'grey.50',
                    }}
                >
                    <ArrowForwardIos sx={{ fontSize: 16, color: 'grey.600' }} />
                </Box>
            </Button>
        </Box>
    );
});
