import React, { useState, useMemo } from 'react';
import { Box, Typography, Paper, Button, useTheme, Divider } from '@mui/material';
import {
  DollarSign,
  Bed,
  Baby,
  Plane,
  FileText,
  Bell,
  ChevronDown,
  ChevronUp,
  Wifi,
  UtensilsCrossed,
  PawPrint,
  Car,
  CreditCard,
  Clock,
} from 'lucide-react';

// Icon mapping for policy types
const iconMap = {
  deposit: DollarSign,
  internet: Wifi,
  meal: UtensilsCrossed,
  children_meal: UtensilsCrossed,
  extra_bed: Bed,
  cot: Bed,
  pets: PawPrint,
  shuttle: Plane,
  parking: Car,
  children: Baby,
  visa: FileText,
  no_show: Bell,
  add_fee: CreditCard,
  check_in_check_out: Clock,
};

interface Policy {
  type: string;
  description: string;
}

interface ProcessedMetapolicies {
  hasAnyPolicies: boolean;
  policies: Policy[];
}

interface HotelMetapoliciesProps {
  metapolicies: ProcessedMetapolicies;
}

const INITIAL_GROUPS_TO_SHOW = 3;

const HotelMetapolicies: React.FC<HotelMetapoliciesProps> = ({ metapolicies }) => {
  const theme = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);

  if (!metapolicies?.hasAnyPolicies || !metapolicies.policies?.length) {
    return null;
  }

  // Group policies by type
  const groupedPolicies = useMemo(() => {
    const groups = new Map<string, string[]>();

    metapolicies.policies.forEach(policy => {
      const existing = groups.get(policy.type) || [];
      existing.push(policy.description);
      groups.set(policy.type, existing);
    });

    return Array.from(groups.entries()).map(([type, descriptions]) => ({
      type,
      descriptions,
    }));
  }, [metapolicies.policies]);

  const totalGroups = groupedPolicies.length;
  const shouldShowExpandButton = totalGroups > INITIAL_GROUPS_TO_SHOW;
  const displayedGroups = shouldShowExpandButton && !isExpanded ? groupedPolicies.slice(0, INITIAL_GROUPS_TO_SHOW) : groupedPolicies;

  // Format type for display
  const formatType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.split('_').join(' ').slice(1);
  };

  // Get icon component for type
  const getIcon = (type: string) => {
    const IconComponent = iconMap[type as keyof typeof iconMap] || FileText;
    return <IconComponent size={20} />;
  };

  // Bold numbers and currency codes in text
  const formatDescription = (text: string) => {
    const parts = text.split(/(\d+\.?\d*\s*[A-Z]{3})/g);
    return (
      <>
        {parts.map((part, i) => {
          if (/\d+\.?\d*\s*[A-Z]{3}/.test(part)) {
            return (
              <Box component="span" key={i} sx={{ fontWeight: 600 }}>
                {part}
              </Box>
            );
          }
          return part;
        })}
      </>
    );
  };

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: { xs: 0, md: 3 },
        border: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
        transition: 'box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        overflow: 'hidden',
        '&:hover': {
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: { xs: 3, sm: 4, md: 6 },
          py: { xs: 2.5, md: 3 },
          borderBottom: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: theme.palette.text.primary,
            fontSize: { xs: '1.25rem', md: '1.5rem' },
          }}
        >
          Hotel Policies
        </Typography>
      </Box>

      {/* Content */}
      <Box sx={{ px: { xs: 3, sm: 4, md: 6 }, py: { xs: 3, md: 4 } }}>
        {/* Grouped Policies */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {displayedGroups.map((group, groupIndex) => (
            <Box key={group.type}>
              {/* Policy Type Header with Icon */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  mb: 2.5,
                }}
              >
                <Box
                  sx={{
                    color: theme.palette.primary.main,
                    display: 'flex',
                    alignItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  {getIcon(group.type)}
                </Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    color: theme.palette.primary.main,
                    fontSize: '1.125rem',
                  }}
                >
                  {formatType(group.type)}
                </Typography>
              </Box>

              {/* Descriptions for this type */}
              <Box sx={{ pl: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {group.descriptions.map((description, descIndex) => (
                  <Box
                    key={descIndex}
                    sx={{
                      display: 'flex',
                      gap: 2,
                      alignItems: 'flex-start',
                    }}
                  >
                    {/* Left border accent */}
                    <Box
                      sx={{
                        width: '2px',
                        minHeight: '1.5rem',
                        backgroundColor: theme.palette.divider,
                        flexShrink: 0,
                        mt: 0.5,
                        mb: 0.5,
                      }}
                    />

                    {/* Description text */}
                    <Typography
                      variant="body2"
                      sx={{
                        color: theme.palette.text.primary,
                        opacity: 0.85,
                        lineHeight: 1.7,
                        flex: 1,
                        fontSize: '0.9375rem',
                      }}
                    >
                      {formatDescription(description.charAt(0).toUpperCase() + description.slice(1))}
                    </Typography>
                  </Box>
                ))}
              </Box>

              {/* Divider between groups */}
              {groupIndex < displayedGroups.length - 1 && <Divider sx={{ mt: 4, opacity: 0.4 }} />}
            </Box>
          ))}
        </Box>

        {/* Expand/Collapse Button */}
        {shouldShowExpandButton && (
          <Button
            onClick={() => setIsExpanded(!isExpanded)}
            fullWidth
            endIcon={isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            sx={{
              mt: 4,
              backgroundColor: theme.palette.grey[50],
              color: theme.palette.text.secondary,
              fontWeight: 600,
              fontSize: '0.875rem',
              textTransform: 'none',
              borderRadius: '8px',
              py: 1.5,
              px: 2,
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              border: `1px solid ${theme.palette.divider}`,
              '&:hover': {
                backgroundColor: theme.palette.grey[100],
                color: theme.palette.text.primary,
              },
            }}
          >
            {isExpanded
              ? 'Show less'
              : `Show ${totalGroups - INITIAL_GROUPS_TO_SHOW} more ${
                  totalGroups - INITIAL_GROUPS_TO_SHOW === 1 ? 'category' : 'categories'
                }`}
          </Button>
        )}
      </Box>
    </Paper>
  );
};

export default HotelMetapolicies;
