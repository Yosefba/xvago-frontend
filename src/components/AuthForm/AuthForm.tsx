// src/components/AuthForm/AuthForm.tsx
import React, { useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Divider,
  Avatar,
  Backdrop,
  CircularProgress,
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";

import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate, useLocation } from "react-router-dom";

import {
  loginOrSignupWithEmail,
  loginWithGoogle,
} from "../../api/auth";
import {
  authSchemas,
  LoginPayload,
  SignUpPayload,
  GooglePayload,
  AuthResponse,
} from "./types";
import { useAuth } from "../../auth/authContext";
import { parseAxiosError } from "../../utils/errorHandler";
import { useSnackbar } from "notistack";

/** ------------------------------------------------------------------ */
type FormValues = {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
};

/** ------------------------------------------------------------------ */
interface AuthFormProps {
  onSuccess?: () => void;
}

export default React.memo(function AuthForm({ onSuccess }: AuthFormProps = {}) {
  /* ----------------------- UI state ----------------------- */
  const [isNewUser, setIsNewUser] = React.useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuth();

  /* ------------------- Resolver (memoised) ------------------- */
  const resolver = useMemo(
    () => zodResolver(isNewUser ? authSchemas.signUp : authSchemas.login),
    [isNewUser],
  );

  /* ------------------- React‑Hook‑Form ------------------- */
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({ resolver });

  /* Reset the whole form when toggling login ↔ signup */
  useEffect(() => {
    reset({});
  }, [isNewUser, reset]);

  /* ------------------- onSubmit (email / password) ------------------- */
  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    // Build the correct payload shape for the back‑end
    const payload = isNewUser
      ? ({
          email: data.email,
          password: data.password,
          firstName: data.firstName?.trim() ?? "",
          lastName: data.lastName?.trim() ?? "",
        } as SignUpPayload)
      : ({
          email: data.email,
          password: data.password,
        } as LoginPayload);

    try {
      const resp = await loginOrSignupWithEmail(payload);
      // Store user globally – you can also store JWT in HttpOnly cookie
      setUser(resp.user);
      // Call onSuccess callback if provided (for modal), otherwise navigate
      if (onSuccess) {
        onSuccess();
      } else {
        const redirectTo = (location.state?.from as string) ?? "/";
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      const { message, fieldErrors } = parseAxiosError(err);
      // Show a snack bar (you’ll see it in the “Snackbars” section)
      enqueueSnackbar(message, { variant: "error" });
      // If backend sent field‑level errors, push them to RHF
      if (fieldErrors) {
        Object.entries(fieldErrors).forEach(([field, msg]) => {
          setError(field as keyof FormValues, { type: "server", message: msg });
        });
      }
    }
  };

  /* ------------------- Google sign‑in handler ------------------- */
  const handleGoogleSuccess = async (credentialResponse: any) => {
    const idToken = credentialResponse?.credential;
    if (!idToken) {
      enqueueSnackbar("Google did not return an ID token", { variant: "error" });
      return;
    }

    const payload: GooglePayload = { idToken };
    try {
      const resp = await loginWithGoogle(payload);
      setUser(resp.user);
      // Call onSuccess callback if provided (for modal), otherwise navigate
      if (onSuccess) {
        onSuccess();
      } else {
        const redirectTo = (location.state?.from as string) ?? "/";
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      const { message } = parseAxiosError(err);
      enqueueSnackbar(message, { variant: "error" });
    }
  };

  /* ------------------- Snackbars (via notistack) ------------------- */
  const { enqueueSnackbar } = useSnackbar();

  /* ------------------- Render ------------------- */
  return (
    <Container maxWidth="xs">
      {/** Global loading spinner – shows on top of everything **/}
      <Backdrop open={isSubmitting} sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <CircularProgress color="inherit" />
      </Backdrop>

      <Box
        sx={{
          marginTop: onSuccess ? 4 : 8,
          marginBottom: onSuccess ? 4 : 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Avatar sx={{ m: 1, bgcolor: "secondary.main" }} aria-hidden="true">
          <LockOutlinedIcon />
        </Avatar>

        <Typography component="h1" variant="h5" mt={1}>
          {isNewUser ? "Create account" : "Sign in"}
        </Typography>

        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          sx={{ mt: 1, width: "100%" }}
        >
          {/* ------------------- EMAIL ------------------- */}
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email address"
            autoComplete="email"
            autoFocus
            {...register("email")}
            error={!!errors.email}
            helperText={errors.email?.message}
            aria-describedby={errors.email ? "email-error" : undefined}
          />

          {/* ------------------- PASSWORD ------------------- */}
          <TextField
            margin="normal"
            required
            fullWidth
            label="Password"
            type="password"
            id="password"
            autoComplete={isNewUser ? "new-password" : "current-password"}
            {...register("password")}
            error={!!errors.password}
            helperText={errors.password?.message}
            aria-describedby={errors.password ? "password-error" : undefined}
          />

          {/* ------------------- NAMES (only signup) ------------------- */}
          {isNewUser && (
            <>
              <TextField
                margin="normal"
                required
                fullWidth
                label="First name"
                id="firstName"
                autoComplete="given-name"
                {...register("firstName")}
                error={!!errors.firstName}
                helperText={errors.firstName?.message}
                aria-describedby={errors.firstName ? "firstName-error" : undefined}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                label="Last name"
                id="lastName"
                autoComplete="family-name"
                {...register("lastName")}
                error={!!errors.lastName}
                helperText={errors.lastName?.message}
                aria-describedby={errors.lastName ? "lastName-error" : undefined}
              />
            </>
          )}

          {/* ------------------- SUBMIT BUTTON ------------------- */}
          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={isSubmitting}
            sx={{ mt: 3, mb: 2 }}
          >
            {isNewUser ? "Sign up" : "Sign in"}
          </Button>

          {/* ------------------- TOGGLE MODE ------------------- */}
          <Button
            fullWidth
            variant="text"
            onClick={() => setIsNewUser((v) => !v)}
            disabled={isSubmitting}
          >
            {isNewUser
              ? "Already have an account? Sign in"
              : "New here? Create an account"}
          </Button>
        </Box>

        {/* ------------------- OR divider ------------------- */}
        <Divider sx={{ width: "100%", my: 2 }}>OR</Divider>

        {/* ------------------- GOOGLE BUTTON ------------------- */}
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => enqueueSnackbar("Google sign‑in failed", { variant: "error" })}
          shape="rectangular"
          width="250"
          // `useEffect` in the root of your app (or index.html) must include the Google client‑id.
          // example: <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID!}>
        />
      </Box>
    </Container>
  );
});
