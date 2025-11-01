// src/components/AuthForm/NameStep.tsx
import React from "react";
import { Box, TextField, Button, Typography } from "@mui/material";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { otpNameSchema, OTPNamePayload } from "./types";
import PersonAddIcon from "@mui/icons-material/PersonAdd";

interface NameStepProps {
  email: string;
  onSubmit: (firstName: string, lastName: string) => Promise<void>;
  isSubmitting: boolean;
}

export default function NameStep({ email, onSubmit, isSubmitting }: NameStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OTPNamePayload>({
    resolver: zodResolver(otpNameSchema),
  });

  const handleFormSubmit: SubmitHandler<OTPNamePayload> = async (data) => {
    await onSubmit(data.firstName, data.lastName);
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
            bgcolor: "success.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
          }}
        >
          <PersonAddIcon sx={{ fontSize: 32 }} />
        </Box>
      </Box>

      <Typography variant="h5" align="center" fontWeight={600}>
        Complete your profile
      </Typography>

      <Typography variant="body2" align="center" color="text.secondary">
        You're almost there! Let us know your name to complete your account.
      </Typography>

      <TextField
        {...register("firstName")}
        label="First name"
        placeholder="John"
        autoComplete="given-name"
        autoFocus
        fullWidth
        error={!!errors.firstName}
        helperText={errors.firstName?.message}
        disabled={isSubmitting}
        sx={{ mt: 2 }}
      />

      <TextField
        {...register("lastName")}
        label="Last name"
        placeholder="Doe"
        autoComplete="family-name"
        fullWidth
        error={!!errors.lastName}
        helperText={errors.lastName?.message}
        disabled={isSubmitting}
      />

      <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
        Creating account for: <strong>{email}</strong>
      </Typography>

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={isSubmitting}
        sx={{ mt: 2, py: 1.5 }}
      >
        {isSubmitting ? "Creating account..." : "Create account"}
      </Button>
    </Box>
  );
}
