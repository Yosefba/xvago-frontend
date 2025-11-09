import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography, Paper, Fade, Slide, alpha, useTheme } from '@mui/material';
import { Info } from 'lucide-react';

interface DescriptionItem {
  title: string;
  paragraphs: string[];
}

interface HotelDescriptionProps {
  description?: DescriptionItem[];
}

const HotelDescription: React.FC<HotelDescriptionProps> = ({ description }) => {
  const theme = useTheme();
  const [visibleSections, setVisibleSections] = useState<Set<number>>(new Set());
  const [activeSection, setActiveSection] = useState<number>(0);
  const [isSticky, setIsSticky] = useState(false);
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    // Observer for fade-in animations
    sectionRefs.current.forEach((ref, index) => {
      if (ref) {
        const observer = new IntersectionObserver(
          entries => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                setTimeout(() => {
                  setVisibleSections(prev => new Set(prev).add(index));
                }, index * 100);
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.1, rootMargin: '0px 0px -50px 0px' },
        );

        observer.observe(ref);
        observers.push(observer);
      }
    });

    return () => {
      observers.forEach(observer => observer.disconnect());
    };
  }, [description]);

  // Track active section and sticky header
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current || !headerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const headerHeight = headerRef.current.offsetHeight;

      // Check if header should be sticky
      setIsSticky(containerRect.top < 0 && containerRect.bottom > headerHeight);

      // Find active section
      let currentActive = 0;
      sectionRefs.current.forEach((ref, index) => {
        if (ref) {
          const rect = ref.getBoundingClientRect();
          if (rect.top < window.innerHeight / 2 && rect.bottom > window.innerHeight / 2) {
            currentActive = index;
          }
        }
      });
      setActiveSection(currentActive);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [description]);

  const displayDescription = description;

  if (!displayDescription || displayDescription.length === 0) {
    return null;
  }

  return (
    <Paper
      ref={containerRef}
      elevation={0}
      sx={{
        position: 'relative',
        borderRadius: { xs: 0, md: 3 },
        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
        borderColor: 'divider',
        overflow: 'hidden',
        transition: 'all 0.3s',
      }}
    >
      {/* Main Header with glossy gradient */}
      <Box
        ref={headerRef}
        sx={{
          position: 'relative',
          p: { xs: 2, sm: 3, md: 3 },
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(
            theme.palette.secondary.main,
            0.03,
          )} 50%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`,
          backdropFilter: 'blur(10px)',
          overflow: 'hidden',
          transition: 'all 0.3s',
          boxShadow: isSticky ? 20 : `0 2px 12px ${alpha(theme.palette.primary.main, 0.04)}`,
          borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.06)}`,
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at 30% 20%, ${alpha(theme.palette.common.white, 0.2)} 0%, transparent 50%)`,
            pointerEvents: 'none',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '50%',
            background: `linear-gradient(180deg, ${alpha(theme.palette.common.white, 0.08)} 0%, transparent 100%)`,
            pointerEvents: 'none',
          },
        }}
      >
        <Typography
          variant="h4"
          sx={{
            position: 'relative',
            fontWeight: 700,
            letterSpacing: '-0.025em',
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 1, sm: 1.5 },
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
          }}
        >
          About This Hotel
        </Typography>
      </Box>

      {/* Sticky Dynamic Header */}
      <Slide direction="down" in={isSticky} mountOnEnter unmountOnExit>
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            background: `linear-gradient(90deg, ${alpha(theme.palette.primary.main, 0.15)} 0%, ${alpha(
              theme.palette.secondary.main,
              0.15,
            )} 50%, ${alpha(theme.palette.primary.main, 0.15)} 100%)`,
            backdropFilter: 'blur(8px)',
            px: { xs: 2, sm: 3, md: 4 },
            py: { xs: 1.5, sm: 2 },
            boxShadow: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 } }}>
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h6"
                sx={{
                  fontSize: { xs: '0.875rem', sm: '1rem', md: '1.125rem' },
                  fontWeight: 600,
                  color: theme.palette.primary.main,
                  letterSpacing: '-0.025em',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {displayDescription[activeSection]?.title}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              {displayDescription.map((_, index) => (
                <Box
                  key={index}
                  sx={{
                    transition: 'all 0.3s',
                    borderRadius: '100px',
                    width: index === activeSection ? { xs: 24, sm: 32 } : { xs: 6, sm: 8 },
                    height: { xs: 6, sm: 8 },
                    bgcolor: index === activeSection ? theme.palette.primary.main : alpha(theme.palette.primary.main, 0.3),
                    boxShadow: index === activeSection ? `0 0 8px ${alpha(theme.palette.primary.main, 0.6)}` : 'none',
                    '&:hover': {
                      bgcolor: index === activeSection ? theme.palette.primary.main : alpha(theme.palette.primary.main, 0.5),
                    },
                  }}
                />
              ))}
            </Box>
          </Box>
        </Box>
      </Slide>

      {/* Content */}
      <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
        {Array.isArray(displayDescription) && displayDescription.length > 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
            {displayDescription.map((d: DescriptionItem, index) => (
              <Box
                key={index}
                ref={(el: HTMLDivElement | null) => {
                  sectionRefs.current[index] = el;
                }}
              >
                <Fade in={visibleSections.has(index)} timeout={700} style={{ transitionDelay: visibleSections.has(index) ? '0ms' : '0ms' }}>
                  <Box>
                    {/* Section Card */}
                    <Paper
                      elevation={1}
                      sx={{
                        position: 'relative',
                        p: { xs: 2, sm: 2.5, md: 3 },
                        borderRadius: { xs: 2, sm: 3 },
                        border: 1,
                        borderColor: 'divider',
                        overflow: 'hidden',
                        transition: 'all 0.3s',
                        '&:hover': {
                          boxShadow: 6,
                          borderColor: alpha(theme.palette.primary.main, 0.3),
                          transform: 'translateY(-4px)',
                          '& .animated-border': {
                            scaleY: 1,
                          },
                          '& .background-glow': {
                            opacity: 1,
                          },
                          '& .dot-ping': {
                            opacity: 0.75,
                          },
                        },
                      }}
                    >
                      {/* Animated left border */}
                      <Box
                        className="animated-border"
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: 4,
                          height: '100%',
                          background: `linear-gradient(180deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                          transformOrigin: 'top',
                          transform: 'scaleY(0)',
                          transition: 'transform 0.5s',
                        }}
                      />

                      {/* Background glow effect on hover */}
                      <Box
                        className="background-glow"
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(
                            theme.palette.secondary.main,
                            0.05,
                          )} 100%)`,
                          opacity: 0,
                          transition: 'opacity 0.5s',
                        }}
                      />

                      <Box sx={{ position: 'relative' }}>
                        {/* Section Title */}
                        <Typography
                          variant="h6"
                          sx={{
                            fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' },
                            fontWeight: 600,
                            color: 'text.primary',
                            mb: { xs: 1.5, sm: 2 },
                            letterSpacing: '-0.025em',
                            display: 'flex',
                            alignItems: 'center',
                            gap: { xs: 1, sm: 1.5 },
                          }}
                        >
                          <Box sx={{ position: 'relative', flexShrink: 0 }}>
                            <Box
                              sx={{
                                width: { xs: 6, sm: 8 },
                                height: { xs: 6, sm: 8 },
                                borderRadius: '50%',
                                bgcolor: theme.palette.primary.main,
                                boxShadow: `0 0 0 ${theme.spacing(0.5)} ${alpha(theme.palette.primary.main, 0.2)}`,
                                transition: 'box-shadow 0.3s',
                                '.MuiPaper-root:hover &': {
                                  boxShadow: `0 0 0 ${theme.spacing(0.75)} ${alpha(theme.palette.primary.main, 0.3)}`,
                                },
                              }}
                            />
                            <Box
                              className="dot-ping"
                              sx={{
                                position: 'absolute',
                                inset: 0,
                                width: { xs: 6, sm: 8 },
                                height: { xs: 6, sm: 8 },
                                borderRadius: '50%',
                                bgcolor: alpha(theme.palette.primary.light, 0.6),
                                opacity: 0,
                                transition: 'opacity 0.3s',
                                animation: 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite',
                                '@keyframes ping': {
                                  '75%, 100%': {
                                    transform: 'scale(2)',
                                    opacity: 0,
                                  },
                                },
                              }}
                            />
                          </Box>
                          {d.title}
                        </Typography>

                        {/* Paragraphs */}
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1.25, sm: 1.5 }, pl: { xs: 1.5, sm: 2.5 } }}>
                          {d.paragraphs.map((p, pIndex) => (
                            <Typography
                              key={pIndex}
                              variant="body1"
                              sx={{
                                color: 'text.secondary',
                                lineHeight: 1.7,
                                fontSize: { xs: '0.875rem', sm: '0.9375rem', md: '1rem' },
                                letterSpacing: '0.01em',
                              }}
                            >
                              {p}
                            </Typography>
                          ))}
                        </Box>
                      </Box>
                    </Paper>

                    {/* Elegant divider between sections */}
                    {index < displayDescription.length - 1 && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 }, my: { xs: 2, sm: 2.5 } }}>
                        <Box
                          sx={{
                            flex: 1,
                            height: '1px',
                            background: `linear-gradient(90deg, transparent, ${alpha(theme.palette.divider, 0.6)}, ${alpha(
                              theme.palette.divider,
                              0.6,
                            )})`,
                          }}
                        />
                        <Box sx={{ position: 'relative' }}>
                          <Box
                            sx={{
                              width: { xs: 6, sm: 8 },
                              height: { xs: 6, sm: 8 },
                              borderRadius: '50%',
                              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                              opacity: 0.6,
                            }}
                          />
                          <Box
                            sx={{
                              position: 'absolute',
                              inset: 0,
                              width: { xs: 6, sm: 8 },
                              height: { xs: 6, sm: 8 },
                              borderRadius: '50%',
                              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.light, 0.8)} 0%, ${alpha(
                                theme.palette.secondary.light,
                                0.8,
                              )} 100%)`,
                              filter: 'blur(4px)',
                              opacity: 0.4,
                            }}
                          />
                        </Box>
                        <Box
                          sx={{
                            flex: 1,
                            height: '1px',
                            background: `linear-gradient(270deg, transparent, ${alpha(theme.palette.divider, 0.6)}, ${alpha(
                              theme.palette.divider,
                              0.6,
                            )})`,
                          }}
                        />
                      </Box>
                    )}
                  </Box>
                </Fade>
              </Box>
            ))}
          </Box>
        ) : (
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 3, sm: 4 },
              textAlign: 'center',
              borderRadius: { xs: 2, sm: 3 },
              borderStyle: 'dashed',
              borderWidth: 2,
              borderColor: 'divider',
            }}
          >
            <Typography variant="body2" sx={{ color: 'text.disabled', fontSize: { xs: '0.875rem', sm: '0.9375rem' } }}>
              No description available for this hotel.
            </Typography>
          </Paper>
        )}
      </Box>
    </Paper>
  );
};

export default HotelDescription;
