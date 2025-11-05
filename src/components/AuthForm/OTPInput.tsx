// src/components/AuthForm/OTPInput.tsx
import React, { useRef, useState, useEffect } from 'react';
import { Box, TextField } from '@mui/material';

interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  error?: boolean;
  autoFocus?: boolean;
}

export default function OTPInput({ value, onChange, length = 6, disabled = false, error = false, autoFocus = true }: OTPInputProps) {
  const [otp, setOtp] = useState<string[]>(value.split('').concat(Array(length).fill('')).slice(0, length));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const newOtp = value.split('').concat(Array(length).fill('')).slice(0, length);
    setOtp(newOtp);

    // Focus on first input when value is cleared (becomes empty)
    if (value === '' && !disabled && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [value, length, disabled]);

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  const handleChange = (index: number, val: string) => {
    // Only allow digits
    const sanitized = val.replace(/\D/g, '');
    if (sanitized.length === 0) {
      // Handle delete
      const newOtp = [...otp];
      newOtp[index] = '';
      setOtp(newOtp);
      onChange(newOtp.join(''));
      return;
    }

    // Handle paste or multiple characters
    if (sanitized.length > 1) {
      const chars = sanitized.split('');
      const newOtp = [...otp];

      // Fill from current index onwards
      chars.forEach((char, i) => {
        if (index + i < length) {
          newOtp[index + i] = char;
        }
      });

      setOtp(newOtp);
      onChange(newOtp.join(''));

      // Focus on the next empty input or last input
      const nextIndex = Math.min(index + chars.length, length - 1);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    // Single character input - take the last character typed
    const newOtp = [...otp];
    newOtp[index] = sanitized[sanitized.length - 1];
    setOtp(newOtp);
    onChange(newOtp.join(''));

    // Auto-focus next input
    if (index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        // If current is empty, move to previous and clear it
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
        onChange(newOtp.join(''));
        inputRefs.current[index - 1]?.focus();
      } else {
        // Clear current
        const newOtp = [...otp];
        newOtp[index] = '';
        setOtp(newOtp);
        onChange(newOtp.join(''));
      }
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text/plain');
    const sanitized = pastedData.replace(/\D/g, '').slice(0, length);

    if (sanitized) {
      const chars = sanitized.split('');
      const newOtp = Array(length).fill('');

      chars.forEach((char, i) => {
        if (i < length) {
          newOtp[i] = char;
        }
      });

      setOtp(newOtp);
      onChange(newOtp.join(''));

      // Focus on the last filled input or last input
      const nextIndex = Math.min(chars.length, length - 1);
      inputRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        justifyContent: 'center',
      }}
    >
      {otp.map((digit, index) => (
        <TextField
          key={index}
          inputRef={el => (inputRefs.current[index] = el)}
          value={digit}
          onChange={e => handleChange(index, e.target.value)}
          onKeyDown={e => handleKeyDown(index, e)}
          onFocus={handleFocus}
          onPaste={handlePaste}
          disabled={disabled}
          error={error}
          inputProps={{
            maxLength: 1,
            inputMode: 'numeric',
            pattern: '[0-9]*',
            style: {
              textAlign: 'center',
              fontSize: '1.5rem',
              fontFamily: 'monospace',
              fontWeight: 'bold',
            },
            'aria-label': `Digit ${index + 1} of ${length}`,
          }}
          sx={{
            width: { xs: '2.5rem', sm: '3rem' },
            '& .MuiOutlinedInput-root': {
              '& fieldset': {
                borderWidth: 1.5,
                borderColor: 'divider',
              },
              '&:hover fieldset': {
                borderColor: 'text.secondary',
              },
              '&.Mui-focused fieldset': {
                borderWidth: 2,
                borderColor: 'primary.main',
              },
              '&.Mui-error fieldset': {
                borderColor: 'error.main',
              },
              '&.Mui-disabled': {
                bgcolor: 'action.disabledBackground',
              },
            },
            '& .MuiInputBase-input': {
              fontSize: { xs: '1.25rem', sm: '1.5rem' },
              padding: { xs: '10px', sm: '14px' },
              color: 'text.primary',
            },
            '& .MuiInputBase-input.Mui-disabled': {
              WebkitTextFillColor: 'text.disabled',
            },
          }}
        />
      ))}
    </Box>
  );
}
