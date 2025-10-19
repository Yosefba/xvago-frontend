// src/utils/errorHandler.ts
import { AxiosError } from "axios";

/**
 * Extract a user‑friendly error message from an AxiosError.
 * It knows about:
 *   - `error.response.data.message` (generic backend message)
 *   - `error.response.data.errors` (field‑level map)
 *   - Network errors / timeouts
 */
export const parseAxiosError = (error: unknown): { message: string; fieldErrors?: Record<string, string> } => {
  if (error instanceof AxiosError) {
    // Backend sent a validation map { errors: { email: "...", password: "…" } }
    const fieldErrors = (error.response?.data as any)?.errors as Record<string, string> | undefined;
    const message = (error.response?.data as any)?.message ?? "Something went wrong";

    if (fieldErrors) {
      return { message, fieldErrors };
    }

    return { message };
  }

  // Not an AxiosError – maybe a thrown literal or something else.
  return { message: (error as any)?.message ?? "Unexpected error" };
};
