// src/api/auth.ts
import axios, { AxiosError } from "axios";
import { AuthResponse, GooglePayload, LoginPayload, SignUpPayload } from "../components/AuthForm/types";
import { User } from "../auth/authContext";

/**
 * Centralised axios instance – you can add interceptors (e.g. refresh token)
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_REACT_APP_API_URL,
  timeout: 12_000,
  withCredentials: true, // <-- crucial for HttpOnly cookies / CSRF
});

api.interceptors.request.use((cfg) => {
  // X‑XSRF‑Token header is automatically added by axios when withCredentials is true
  // but if you have a custom header you can do it here:
  // cfg.headers["X-XSRF-Token"] = getCsrfTokenFromCookie();
  return cfg;
});

/** ----------------- EMAIL / PASSWORD ----------------- */
export const loginOrSignupWithEmail = async (
  payload: LoginPayload | SignUpPayload,
): Promise<AuthResponse> => {
  const endpoint = "firstName" in payload ? "/api/auth/email" : "/api/auth/email";
  const { data } = await api.post<AuthResponse>(endpoint, payload);
  return data;
};

/** ----------------- GOOGLE ----------------- */
export const loginWithGoogle = async (payload: GooglePayload): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>("/api/auth/google", payload);
  return data;
};

/** ----------------- OTP PASSWORDLESS ----------------- */
export const sendOTP = async (email: string): Promise<{ message: string }> => {
  const { data } = await api.post("/api/auth/otp/send", { email });
  return data;
};

export const verifyOTP = async (
  email: string,
  code: string
): Promise<{ isNewUser: boolean; user?: AuthResponse["user"] }> => {
  const { data } = await api.post("/api/auth/otp/verify", { email, code });
  return data;
};

export const completeSignup = async (
  email: string,
  firstName: string,
  lastName: string
): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>("/api/auth/otp/complete", {
    email,
    firstName,
    lastName,
  });
  return data;
};

/** ----------------- PROFILE UPDATE ----------------- */
export const updateProfile = async (
  profileData: Partial<Pick<User, 'firstName' | 'lastName' | 'phone'>>
): Promise<User> => {
  const { data } = await api.put<User>("/api/auth/profile", profileData);
  return data;
};

/** Re‑export the axios instance for advanced use‑cases */
export default api;
