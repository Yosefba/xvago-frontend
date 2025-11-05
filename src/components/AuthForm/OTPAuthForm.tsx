// src/components/AuthForm/OTPAuthForm.tsx
import React, { useState } from "react";
import { Box, Divider, Backdrop, CircularProgress } from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import { useSnackbar } from "notistack";
import { GoogleLogin } from "@react-oauth/google";

import { sendOTP, verifyOTP, completeSignup, loginWithGoogle } from "../../api/auth";
import { useAuth } from "../../auth/authContext";
import { parseAxiosError } from "../../utils/errorHandler";
import { OTPStep, GooglePayload } from "./types";

import EmailStep from "./EmailStep";
import CodeStep from "./CodeStep";
import NameStep from "./NameStep";

interface OTPAuthFormProps {
  onSuccess?: () => void;
}

export default function OTPAuthForm({ onSuccess }: OTPAuthFormProps = {}) {
  const [step, setStep] = useState<OTPStep>("email");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(3);

  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuth();
  const { enqueueSnackbar } = useSnackbar();

  /** ------------------- Step 1: Send OTP ------------------- */
  const handleSendOTP = async (emailInput: string) => {
    setIsSubmitting(true);
    try {
      await sendOTP(emailInput);
      setEmail(emailInput);
      setStep("code");
      setAttemptsLeft(3); // Reset attempts
      enqueueSnackbar("Code sent! Check your email.", { variant: "success" });
    } catch (err) {
      const { message } = parseAxiosError(err);
      enqueueSnackbar(message, { variant: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  /** ------------------- Step 2: Verify OTP ------------------- */
  const handleVerifyOTP = async (code: string) => {
    setIsSubmitting(true);
    try {
      const result = await verifyOTP(email, code);

      if (result.isNewUser) {
        // New user → collect name
        setStep("name");
      } else {
        // Existing user → logged in
        if (result.user) {
          setUser(result.user);
        }
        handleSuccess();
      }
    } catch (err: any) {
      const { message } = parseAxiosError(err);

      // Handle rate limiting or attempt tracking
      if (err.response?.data?.attemptsLeft !== undefined) {
        setAttemptsLeft(err.response.data.attemptsLeft);
      } else {
        setAttemptsLeft((prev) => Math.max(0, prev - 1));
      }

      enqueueSnackbar(message, { variant: "error" });
      throw err; // Re-throw to allow CodeStep to clear the input
    } finally {
      setIsSubmitting(false);
    }
  };

  /** ------------------- Step 3: Complete Signup (new users) ------------------- */
  const handleCompleteSignup = async (firstName: string, lastName: string) => {
    setIsSubmitting(true);
    try {
      const result = await completeSignup(email, firstName, lastName);
      setUser(result.user);
      enqueueSnackbar("Account created successfully!", { variant: "success" });
      handleSuccess();
    } catch (err) {
      const { message } = parseAxiosError(err);
      enqueueSnackbar(message, { variant: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  /** ------------------- Resend OTP ------------------- */
  const handleResendOTP = async () => {
    try {
      await sendOTP(email);
      setAttemptsLeft(3); // Reset attempts
      enqueueSnackbar("New code sent!", { variant: "success" });
    } catch (err) {
      const { message } = parseAxiosError(err);
      enqueueSnackbar(message, { variant: "error" });
      throw err; // Re-throw to handle in CodeStep
    }
  };

  /** ------------------- Google Sign-in ------------------- */
  const handleGoogleSuccess = async (credentialResponse: any) => {
    const idToken = credentialResponse?.credential;
    if (!idToken) {
      enqueueSnackbar("Google did not return an ID token", { variant: "error" });
      return;
    }

    setIsSubmitting(true);
    const payload: GooglePayload = { idToken };
    try {
      const resp = await loginWithGoogle(payload);
      setUser(resp.user);
      handleSuccess();
    } catch (err) {
      const { message } = parseAxiosError(err);
      enqueueSnackbar(message, { variant: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  /** ------------------- Success Handler ------------------- */
  const handleSuccess = () => {
    if (onSuccess) {
      onSuccess();
    } else {
      const redirectTo = (location.state?.from as string) ?? "/";
      navigate(redirectTo, { replace: true });
    }
  };

  /** ------------------- Back to Email ------------------- */
  const handleBackToEmail = () => {
    setStep("email");
    setEmail("");
  };

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 400,
        mx: "auto",
        px: 3,
        py: 4,
      }}
    >
      {/* Loading Backdrop */}
      <Backdrop open={isSubmitting} sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <CircularProgress color="inherit" />
      </Backdrop>

      {/* Step Rendering */}
      {step === "email" && (
        <EmailStep onSubmit={handleSendOTP} isSubmitting={isSubmitting} />
      )}

      {step === "code" && (
        <CodeStep
          email={email}
          onSubmit={handleVerifyOTP}
          onResend={handleResendOTP}
          onBack={handleBackToEmail}
          isSubmitting={isSubmitting}
          attemptsLeft={attemptsLeft}
        />
      )}

      {step === "name" && (
        <NameStep
          email={email}
          onSubmit={handleCompleteSignup}
          isSubmitting={isSubmitting}
        />
      )}

      {/* Google Sign-in (only on email step) */}
      {step === "email" && (
        <>
          <Divider sx={{ my: 3 }}>OR</Divider>
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => enqueueSnackbar("Google sign-in failed", { variant: "error" })}
              shape="rectangular"
              width="300"
            />
          </Box>
        </>
      )}
    </Box>
  );
}
