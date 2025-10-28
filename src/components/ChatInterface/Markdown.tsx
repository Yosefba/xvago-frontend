import { Box, Typography, useTheme, useMediaQuery } from '@mui/material';
import { Components } from 'react-markdown';

export const markdownComponents: Components = {
  // Paragraphs
  p: ({ children }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    return (
      <Typography
        variant="body1"
        sx={{
          lineHeight: 1.7,
          color: 'text.primary',
          fontSize: { xs: '1rem', sm: '1rem' },
          '&:last-child': { mb: 0 },
        }}
      >
        {children}
      </Typography>
    );
  },

  // Headings
  h1: ({ children }) => (
    <Typography
      variant="h3"
      component="h1"
      sx={{
        mt: { xs: 3, sm: 4 },
        mb: { xs: 1.5, sm: 2 },
        fontWeight: 600,
        fontSize: { xs: '1.5rem', sm: '1.75rem', md: '1.875rem' },
        color: 'text.primary',
        letterSpacing: '-0.02em',
      }}
    >
      {children}
    </Typography>
  ),

  h2: ({ children }) => (
    <Typography
      variant="h4"
      component="h2"
      sx={{
        mt: { xs: 2.5, sm: 3.5 },
        mb: { xs: 1.25, sm: 1.75 },
        fontWeight: 600,
        fontSize: { xs: '1.25rem', sm: '1.375rem', md: '1.5rem' },
        color: 'text.primary',
        letterSpacing: '-0.01em',
      }}
    >
      {children}
    </Typography>
  ),

  h3: ({ children }) => (
    <Typography
      variant="h5"
      component="h3"
      sx={{
        mt: { xs: 2, sm: 3 },
        mb: { xs: 1, sm: 1.5 },
        fontWeight: 600,
        fontSize: { xs: '1.125rem', sm: '1.25rem' },
        color: 'text.primary',
      }}
    >
      {children}
    </Typography>
  ),

  h4: ({ children }) => (
    <Typography
      variant="h6"
      component="h4"
      sx={{
        mt: { xs: 1.75, sm: 2.5 },
        mb: { xs: 1, sm: 1.25 },
        fontWeight: 600,
        fontSize: { xs: '1.05rem', sm: '1.1rem' },
        color: 'text.primary',
      }}
    >
      {children}
    </Typography>
  ),

  h5: ({ children }) => (
    <Typography
      variant="subtitle1"
      component="h5"
      sx={{
        mt: { xs: 1.5, sm: 2 },
        mb: { xs: 0.75, sm: 1 },
        fontWeight: 600,
        fontSize: { xs: '0.95rem', sm: '1rem' },
        color: 'text.primary',
      }}
    >
      {children}
    </Typography>
  ),

  h6: ({ children }) => (
    <Typography
      variant="subtitle2"
      component="h6"
      sx={{
        mt: { xs: 1.5, sm: 2 },
        mb: { xs: 0.75, sm: 1 },
        fontWeight: 600,
        fontSize: { xs: '0.875rem', sm: '0.9rem' },
        color: 'text.secondary',
      }}
    >
      {children}
    </Typography>
  ),

  // Code blocks
  code: ({ inline, children, className, ...props }: any) => {
    const language = className?.replace('language-', '') || '';

    return inline ? (
      <Box
        component="code"
        sx={{
          bgcolor: 'rgba(175, 184, 193, 0.2)',
          color: 'text.primary',
          px: { xs: 0.5, sm: 0.75 },
          py: 0.25,
          borderRadius: 0.5,
          fontSize: { xs: '0.825em', sm: '0.875em' },
          fontFamily: '"SF Mono", "Consolas", "Monaco", monospace',
          fontWeight: 500,
          wordBreak: 'break-word',
        }}
        {...props}
      >
        {children}
      </Box>
    ) : (
      <Box sx={{ my: { xs: 1.5, sm: 2 }, mx: { xs: -2, sm: 0 } }}>
        {language && (
          <Box
            sx={{
              bgcolor: '#343541',
              color: 'grey.400',
              px: { xs: 1.5, sm: 2 },
              py: { xs: 0.5, sm: 0.75 },
              fontSize: { xs: '0.7rem', sm: '0.75rem' },
              fontFamily: 'monospace',
              borderTopLeftRadius: { xs: 0, sm: 1 },
              borderTopRightRadius: { xs: 0, sm: 1 },
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            {language}
          </Box>
        )}
        <Box
          component="pre"
          sx={{
            bgcolor: '#000000',
            color: '#ececec',
            p: { xs: 1.5, sm: 2 },
            borderRadius: language ? { xs: 0, sm: '0 0 8px 8px' } : { xs: 0, sm: 1 },
            overflow: 'auto',
            fontSize: { xs: '0.8rem', sm: '0.875rem' },
            lineHeight: 1.7,
            fontFamily: '"SF Mono", "Consolas", "Monaco", monospace',
            maxWidth: '100%',
            '&::-webkit-scrollbar': {
              height: { xs: 6, sm: 8 },
              width: { xs: 6, sm: 8 },
            },
            '&::-webkit-scrollbar-track': {
              bgcolor: 'transparent',
            },
            '&::-webkit-scrollbar-thumb': {
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              borderRadius: 1,
              '&:hover': {
                bgcolor: 'rgba(255, 255, 255, 0.3)',
              },
            },
          }}
        >
          <code {...props}>{children}</code>
        </Box>
      </Box>
    );
  },

  // Lists
  ul: ({ children }) => (
    <Box
      component="ul"
      sx={{
        pl: { xs: 2.5, sm: 3 },
        my: { xs: 1, sm: 1.5 },
        '& li': {
          mb: 0.5,
          lineHeight: 1.7,
          fontSize: { xs: '0.9rem', sm: '0.95rem' },
          '&::marker': {
            color: 'text.secondary',
          },
        },
        '& ul': {
          mt: 0.5,
        },
      }}
    >
      {children}
    </Box>
  ),

  ol: ({ children }) => (
    <Box
      component="ol"
      sx={{
        pl: { xs: 2.5, sm: 3 },
        my: { xs: 1, sm: 1.5 },
        '& li': {
          mb: 0.5,
          lineHeight: 1.7,
          fontSize: { xs: '0.9rem', sm: '0.95rem' },
          '&::marker': {
            color: 'text.secondary',
            fontWeight: 600,
          },
        },
        '& ol': {
          mt: 0.5,
        },
      }}
    >
      {children}
    </Box>
  ),

  li: ({ children }) => (
    <Box
      component="li"
      sx={{
        '& > p': {
          mb: 0.5,
        },
      }}
    >
      {children}
    </Box>
  ),

  // Links
  a: ({ children, href }) => (
    <Box
      component="a"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      sx={{
        color: 'primary.main',
        textDecoration: 'underline',
        textDecorationColor: 'transparent',
        transition: 'all 0.2s ease',
        fontWeight: 500,
        wordBreak: 'break-word',
        '&:hover': {
          textDecorationColor: 'currentColor',
          opacity: 0.8,
        },
      }}
    >
      {children}
    </Box>
  ),

  // Blockquotes
  blockquote: ({ children }) => (
    <Box
      component="blockquote"
      sx={{
        borderLeft: { xs: 2, sm: 3 },
        borderColor: 'divider',
        bgcolor: 'action.hover',
        pl: { xs: 1.5, sm: 2.5 },
        pr: { xs: 1.5, sm: 2 },
        py: { xs: 1, sm: 1.25 },
        my: { xs: 1.5, sm: 2 },
        ml: 0,
        mr: { xs: 0, sm: 0 },
        color: 'text.secondary',
        borderRadius: '0 4px 4px 0',
        fontSize: { xs: '0.9rem', sm: '0.95rem' },
        '& p': {
          mb: 1,
          '&:last-child': { mb: 0 },
        },
      }}
    >
      {children}
    </Box>
  ),

  // Horizontal rule
  hr: () => (
    <Box
      component="hr"
      sx={{
        border: 'none',
        borderTop: 1,
        borderColor: 'divider',
        my: { xs: 2, sm: 3 },
      }}
    />
  ),

  // Tables
  table: ({ children }) => (
    <Box
      sx={{
        width: '100%',
        overflowX: 'auto',
        my: { xs: 1.5, sm: 2 },
        mx: { xs: -2, sm: 0 },
        borderRadius: { xs: 0, sm: 1 },
        border: { xs: 0, sm: 1 },
        borderColor: 'divider',
        // Mobile: add touch scrolling indicators
        WebkitOverflowScrolling: 'touch',
        '&::-webkit-scrollbar': {
          height: { xs: 4, sm: 8 },
        },
        '&::-webkit-scrollbar-track': {
          bgcolor: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          bgcolor: 'action.disabled',
          borderRadius: 1,
        },
      }}
    >
      <Box
        component="table"
        sx={{
          width: 'max-content',
          minWidth: { xs: '100%', sm: '100%' },
          borderCollapse: 'collapse',
          fontSize: { xs: '0.8rem', sm: '0.9rem' },
        }}
      >
        {children}
      </Box>
    </Box>
  ),

  thead: ({ children }) => (
    <Box
      component="thead"
      sx={{
        bgcolor: 'action.hover',
      }}
    >
      {children}
    </Box>
  ),

  tbody: ({ children }) => <Box component="tbody">{children}</Box>,

  tr: ({ children }) => (
    <Box
      component="tr"
      sx={{
        '&:not(:last-child)': {
          borderBottom: 1,
          borderColor: 'divider',
        },
        '&:hover': {
          bgcolor: 'action.hover',
        },
      }}
    >
      {children}
    </Box>
  ),

  th: ({ children }) => (
    <Box
      component="th"
      sx={{
        px: { xs: 1, sm: 2 },
        py: { xs: 1, sm: 1.5 },
        textAlign: 'left',
        fontWeight: 600,
        color: 'text.primary',
        borderBottom: 2,
        borderColor: 'divider',
        whiteSpace: { xs: 'nowrap', sm: 'normal' },
      }}
    >
      {children}
    </Box>
  ),

  td: ({ children }) => (
    <Box
      component="td"
      sx={{
        px: { xs: 1, sm: 2 },
        py: { xs: 1, sm: 1.5 },
        color: 'text.primary',
        lineHeight: 1.6,
      }}
    >
      {children}
    </Box>
  ),

  // Images
  img: ({ src, alt }) => (
    <Box
      component="img"
      src={src}
      alt={alt}
      sx={{
        maxWidth: '100%',
        height: 'auto',
        borderRadius: { xs: 0, sm: 1 },
        my: { xs: 1.5, sm: 2 },
        mx: { xs: -2, sm: 0 },
        display: 'block',
        width: { xs: 'calc(100% + 32px)', sm: 'auto' },
      }}
    />
  ),

  // Strong/Bold
  strong: ({ children }) => (
    <Box
      component="strong"
      sx={{
        fontWeight: 600,
        color: 'text.primary',
      }}
    >
      {children}
    </Box>
  ),

  // Emphasis/Italic
  em: ({ children }) => (
    <Box
      component="em"
      sx={{
        fontStyle: 'italic',
      }}
    >
      {children}
    </Box>
  ),

  // Deleted text
  del: ({ children }) => (
    <Box
      component="del"
      sx={{
        textDecoration: 'line-through',
        color: 'text.secondary',
      }}
    >
      {children}
    </Box>
  ),
};
