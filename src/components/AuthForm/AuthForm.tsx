// src/components/AuthForm/AuthForm.tsx
import React from "react";
import { Container, Box } from "@mui/material";
import OTPAuthForm from "./OTPAuthForm";

/** ------------------------------------------------------------------ */
interface AuthFormProps {
  onSuccess?: () => void;
}

export default React.memo(function AuthForm({ onSuccess }: AuthFormProps = {}) {
  return (
    <Container maxWidth="xs">
      <Box
        sx={{
          marginTop: onSuccess ? 0 : 8,
          marginBottom: onSuccess ? 0 : 4,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <OTPAuthForm onSuccess={onSuccess} />
      </Box>
    </Container>
  );
});
