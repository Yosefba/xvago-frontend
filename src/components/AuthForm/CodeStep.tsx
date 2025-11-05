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
  const [lastSubmittedCode, setLastSubmittedCode] = useState("");

  const {
    handleSubmit,
    control,
    formState: { errors },
    watch,
    setValue,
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
    const submittedCode = data.code;
    setLastSubmittedCode(submittedCode);
    try {
      await onSubmit(submittedCode);
    } catch (error) {
      // Clear the OTP input on error for better UX
      setValue("code", "", { shouldValidate: false });
      // Reset lastSubmittedCode so the user can resubmit
      setLastSubmittedCode("");
      throw error;
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    try {
      await onResend();
      // Clear the input and reset state when a new code is sent
      setValue("code", "", { shouldValidate: false });
      setLastSubmittedCode("");
      setCountdown(60);
      setCanResend(false);
    } catch (error) {
      // If resend fails, allow trying again
      setCanResend(true);
      throw error;
    } finally {
      setIsResending(false);
    }
  };

  // Auto-submit when code is complete (only if not already submitting and code is different from last submitted)
  useEffect(() => {
    if (
      codeValue.length === 6 &&
      !errors.code &&
      !isSubmitting &&
      codeValue !== lastSubmittedCode
    ) {
      handleSubmit(handleFormSubmit)();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeValue, errors.code, isSubmitting, lastSubmittedCode]);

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
        size="small"
        sx={{
          alignSelf: "flex-start",
          ml: -0.5,
          color: "text.secondary",
          "&:hover": {
            bgcolor: "action.hover",
          },
        }}
        aria-label="Go back to email entry"
      >
        <ArrowBackIcon fontSize="small" />
      </IconButton>

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          mb: 2,
          mt: 1,
        }}
      >
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            bgcolor: "rgba(0, 0, 0, 0.04)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "text.secondary",
          }}
        >
          <LockIcon sx={{ fontSize: 28 }} />
        </Box>
      </Box>

      <Typography
        variant="h5"
        align="center"
        sx={{
          fontWeight: 600,
          fontSize: { xs: "1.25rem", sm: "1.5rem" },
          color: "text.primary",
          mb: 1,
        }}
      >
        Check your email
      </Typography>

      <Typography
        variant="body2"
        align="center"
        sx={{
          color: "text.secondary",
          fontSize: "0.875rem",
        }}
      >
        We sent a 6-digit code to
        <br />
        <Box
          component="span"
          sx={{
            color: "text.primary",
            fontWeight: 500,
          }}
        >
          {email}
        </Box>
      </Typography>

      <Box sx={{ mt: 3, mb: 1 }}>
        <Controller
          name="code"
          control={control}
          render={({ field }) => (
            <OTPInput
              value={field.value}
              onChange={field.onChange}
              disabled={isSubmitting || attemptsLeft === 0}
              error={!!errors.code}
            />
          )}
        />
        {errors.code && (
          <Typography
            variant="caption"
            align="center"
            display="block"
            sx={{
              mt: 1.5,
              color: "error.main",
              fontSize: "0.75rem",
            }}
          >
            {errors.code.message}
          </Typography>
        )}
      </Box>

      {attemptsLeft < 3 && (
        <Alert
          severity={attemptsLeft === 0 ? "error" : "warning"}
          sx={{
            mt: 1,
            bgcolor: attemptsLeft === 0 ? "error.light" : "warning.light",
            color: attemptsLeft === 0 ? "error.dark" : "warning.dark",
            "& .MuiAlert-icon": {
              color: attemptsLeft === 0 ? "error.main" : "warning.main",
            },
            fontSize: "0.875rem",
            py: 0.75,
          }}
        >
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
          gap: 0.5,
          mt: 3,
        }}
      >
        {canResend ? (
          <Button
            onClick={handleResend}
            disabled={isResending}
            variant="text"
            size="small"
            sx={{
              textTransform: "none",
              fontWeight: 500,
              fontSize: "0.875rem",
              color: "primary.main",
              "&:hover": {
                bgcolor: "action.hover",
              },
            }}
          >
            {isResending ? "Sending..." : "Resend code"}
          </Button>
        ) : (
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              fontSize: "0.875rem",
              py: 0.5,
            }}
          >
            Resend code in {countdown}s
          </Typography>
        )}

        <Typography
          variant="caption"
          sx={{
            color: "text.disabled",
            fontSize: "0.75rem",
          }}
        >
          Didn't receive it? Check your spam folder
        </Typography>
      </Box>
    </Box>
  );
}
