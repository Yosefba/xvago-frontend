// src/components/AuthForm/types.ts
import { z } from "zod";

/** ------------------- ZOD SCHEMAS ------------------- */
export const baseSchema = z.object({
  email: z.string().email({ message: "Invalid e‑mail address" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
});

export const signUpSchema = baseSchema.extend({
  firstName: z.string().min(1, { message: "First name required" }),
  lastName: z.string().min(1, { message: "Last name required" }),
});

/**
 * Export the two schemas together so we can switch in a single call.
 */
export const authSchemas = {
  login: baseSchema,
  signUp: signUpSchema,
};

/** ------------------- TS TYPES ------------------- */
export type LoginPayload = {
  email: string;
  password: string;
};

export type SignUpPayload = LoginPayload & {
  firstName: string;
  lastName: string;
};

export type GooglePayload = {
  idToken: string;
};

/**
 * Whatever your backend returns after a successful auth.
 * Adjust the shape to match your API.
 */
export interface AuthResponse {
  token: string; // e.g. JWT (might be sent as HttpOnly cookie only)
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}
