// src/api/auth.ts
import axios, { AxiosError } from "axios";
import { AuthResponse, GooglePayload, LoginPayload, SignUpPayload } from "../components/AuthForm/types";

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

/** Re‑export the axios instance for advanced use‑cases */
export default api;
