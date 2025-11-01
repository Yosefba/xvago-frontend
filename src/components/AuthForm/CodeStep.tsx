// src/components/AuthForm/CodeStep.tsx
import React, { useState, useEffect } from "react";
import { Box, Button, Typography, Alert, IconButton } from "@mui/material";
import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { otpCodeSchema, OTPCodePayload } from "./types";
import OTPInput from "./OTPInput";
import LockIcon from "@mui/icons-material/Lock";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

interface CodeStepProps {
  email: string;
  onSubmit: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  onBack: () => void;
  isSubmitting: boolean;
  attemptsLeft?: number;
}

export default function CodeStep({
  email,
  onSubmit,
  onResend,
  onBack,
  isSubmitting,
  attemptsLeft = 3,
}: CodeStepProps) {
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const {
    handleSubmit,
    control,
    formState: { errors },
    watch,
  } = useForm<OTPCodePayload>({
    resolver: zodResolver(otpCodeSchema),
    defaultValues: { code: "" },
  });

  const codeValue = watch("code");

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleFormSubmit: SubmitHandler<OTPCodePayload> = async (data) => {
    await onSubmit(data.code);
  };

  const handleResend = async () => {
    setIsResending(true);
    try {
      await onResend();
      setCountdown(60);
      setCanResend(false);
    } finally {
      setIsResending(false);
    }
  };

  // Auto-submit when code is complete
  useEffect(() => {
    if (codeValue.length === 6 && !errors.code) {
      handleSubmit(handleFormSubmit)();
    }
  }, [codeValue]);

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(handleFormSubmit)}
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        width: "100%",
      }}
    >
      <IconButton
        onClick={onBack}
        disabled={isSubmitting}
        sx={{
          alignSelf: "flex-start",
          ml: -1,
        }}
        aria-label="Go back to email entry"
      >
        <ArrowBackIcon />
      </IconButton>

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          mb: 1,
        }}
      >
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            bgcolor: "primary.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
          }}
        >
          <LockIcon sx={{ fontSize: 32 }} />
        </Box>
      </Box>

      <Typography variant="h5" align="center" fontWeight={600}>
        Check your email
      </Typography>

      <Typography variant="body2" align="center" color="text.secondary">
        We sent a 6-digit code to
        <br />
        <strong>{email}</strong>
      </Typography>

      <Box sx={{ mt: 2, mb: 1 }}>
        <Controller
          name="code"
          control={control}
          render={({ field }) => (
            <OTPInput
              value={field.value}
              onChange={field.onChange}
              disabled={isSubmitting}
              error={!!errors.code}
            />
          )}
        />
        {errors.code && (
          <Typography
            variant="caption"
            color="error"
            align="center"
            display="block"
            sx={{ mt: 1 }}
          >
            {errors.code.message}
          </Typography>
        )}
      </Box>

      {attemptsLeft < 3 && (
        <Alert severity="warning" sx={{ mt: 1 }}>
          {attemptsLeft > 0
            ? `${attemptsLeft} attempt${attemptsLeft !== 1 ? "s" : ""} remaining`
            : "Maximum attempts reached. Please request a new code."}
        </Alert>
      )}

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 1,
          mt: 2,
        }}
      >
        {canResend ? (
          <Button
            onClick={handleResend}
            disabled={isResending || attemptsLeft === 0}
            variant="text"
          >
            {isResending ? "Sending..." : "Resend code"}
          </Button>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Resend code in {countdown}s
          </Typography>
        )}

        <Typography variant="caption" color="text.secondary">
          Didn't receive it? Check your spam folder
        </Typography>
      </Box>
    </Box>
  );
}
