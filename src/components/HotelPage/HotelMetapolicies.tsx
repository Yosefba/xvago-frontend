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
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { markdownComponents } from '../ChatInterface/Markdown';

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
  extraInfo?: any;
}

const INITIAL_GROUPS_TO_SHOW = 3;

const HotelMetapolicies: React.FC<HotelMetapoliciesProps> = ({ metapolicies, extraInfo }) => {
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
        borderRadius: { xs: 0, md: 4 },
        border: 1,
        borderColor: 'divider',
        transition: 'box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: { xs: 2, md: 3 },
          py: { xs: 2.5, md: 3 },
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontWeight: 600,
            color: 'text.primary',
          }}
        >
          Hotel Policies
        </Typography>
      </Box>

      {/* Content */}
      <Box sx={{ px: { xs: 3, sm: 4, md: 6 }, py: { xs: 3, md: 4 } }}>
        {/* Grouped Policies */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {displayedGroups.map(group => (
            <Box key={group.type}>
              {/* Policy Type Header */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  mb: 2,
                }}
              >
                <Box
                  sx={{
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {getIcon(group.type)}
                </Box>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 600,
                    color: 'primary.main',
                  }}
                >
                  {formatType(group.type)}
                </Typography>
              </Box>

              {/* Descriptions - Simple list with good spacing */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {group.descriptions.map((description, descIndex) => (
                  <Typography
                    key={descIndex}
                    variant="body2"
                    sx={{
                      color: 'text.primary',
                      lineHeight: 1.6,
                    }}
                  >
                    {formatDescription(description.charAt(0).toUpperCase() + description.slice(1))}
                  </Typography>
                ))}
              </Box>
            </Box>
          ))}

          {/* Extra Info Section - Placed Last */}
          {extraInfo && (
            <Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  mb: 2,
                }}
              >
                <Box
                  sx={{
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {getIcon('additional_info')}
                </Box>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 600,
                    color: 'primary.main',
                  }}
                >
                  Additional Information
                </Typography>
              </Box>

              {typeof extraInfo === 'string' ? (
                <Box sx={{ '& > *:first-of-type': { mt: 0 } }}>
                  <ReactMarkdown
                    components={markdownComponents}
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw]}
                  >
                    {extraInfo}
                  </ReactMarkdown>
                </Box>
              ) : (
                <Typography
                  variant="body2"
                  component="pre"
                  sx={{
                    color: 'text.primary',
                    lineHeight: 1.6,
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'monospace',
                  }}
                >
                  {JSON.stringify(extraInfo, null, 2)}
                </Typography>
              )}
            </Box>
          )}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* Expand/Collapse Button */}
          {shouldShowExpandButton && (
            <Button
              onClick={() => setIsExpanded(!isExpanded)}
              variant="text"
              sx={{
                mt: 3,
                px: 3,
                border: '1px solid',
                borderColor: 'divider',
                transition: 'all 0.25s cubic-bezier(0.22, 0.61, 0.36, 1)',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              {isExpanded
                ? 'Show less'
                : `Show ${totalGroups - INITIAL_GROUPS_TO_SHOW} more ${
                    totalGroups - INITIAL_GROUPS_TO_SHOW === 1 ? 'category' : 'categories'
                  }`}
              <motion.div
                animate={{ rotate: isExpanded ? 180 : 0 }}
                transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  height: 18, // match icon size
                }}
              >
                <ChevronDown size={18} strokeWidth={2.5} />
              </motion.div>
            </Button>
          )}
        </Box>
      </Box>
    </Paper>
  );
};

export default HotelMetapolicies;
