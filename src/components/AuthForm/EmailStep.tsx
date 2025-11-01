// src/components/AuthForm/EmailStep.tsx
import React from "react";
import { Box, TextField, Button, Typography } from "@mui/material";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { otpEmailSchema, OTPEmailPayload } from "./types";
import EmailIcon from "@mui/icons-material/Email";

interface EmailStepProps {
  onSubmit: (email: string) => Promise<void>;
  isSubmitting: boolean;
}

export default function EmailStep({ onSubmit, isSubmitting }: EmailStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OTPEmailPayload>({
    resolver: zodResolver(otpEmailSchema),
  });

  const handleFormSubmit: SubmitHandler<OTPEmailPayload> = async (data) => {
    await onSubmit(data.email);
  };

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
          <EmailIcon sx={{ fontSize: 32 }} />
        </Box>
      </Box>

      <Typography variant="h5" align="center" fontWeight={600}>
        Welcome
      </Typography>

      <Typography variant="body2" align="center" color="text.secondary">
        Enter your email to get started. We'll send you a secure code to sign in.
      </Typography>

      <TextField
        {...register("email")}
        type="email"
        label="Email address"
        placeholder="you@example.com"
        autoComplete="email"
        autoFocus
        fullWidth
        error={!!errors.email}
        helperText={errors.email?.message}
        disabled={isSubmitting}
        sx={{ mt: 2 }}
      />

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={isSubmitting}
        sx={{ mt: 1, py: 1.5 }}
      >
        Continue
      </Button>

      <Typography variant="caption" align="center" color="text.secondary" sx={{ mt: 1 }}>
        By continuing, you agree to our Terms of Service and Privacy Policy
      </Typography>
    </Box>
  );
}
