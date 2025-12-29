import { z } from 'zod'

/** ------------------- OTP SCHEMAS ------------------- */

// English letters, spaces, hyphens, and apostrophes only (common name characters)
const nameRegex = /^[A-Za-z][A-Za-z\s'-]*$/

export const otpEmailSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'Email is required' })
    .email({ message: 'Please enter a valid email address' }),
})

export const otpCodeSchema = z.object({
  code: z
    .string()
    .length(6, { message: 'Code must be 6 digits' })
    .regex(/^\d+$/, { message: 'Code must contain only numbers' }),
})

export const otpNameSchema = z.object({
  firstName: z
    .string()
    .min(1, { message: 'First name is required' })
    .min(2, { message: 'First name must be at least 2 characters' })
    .max(50, { message: 'First name is too long' })
    .regex(nameRegex, { message: 'Please use English letters only' }),
  lastName: z
    .string()
    .min(1, { message: 'Last name is required' })
    .min(2, { message: 'Last name must be at least 2 characters' })
    .max(50, { message: 'Last name is too long' })
    .regex(nameRegex, { message: 'Please use English letters only' }),
})

/** ------------------- OTP TYPES ------------------- */
export type OTPStep = 'email' | 'code' | 'name'

export type OTPEmailPayload = z.infer<typeof otpEmailSchema>
export type OTPCodePayload = z.infer<typeof otpCodeSchema>
export type OTPNamePayload = z.infer<typeof otpNameSchema>

/** ------------------- AUTH TYPES ------------------- */
export interface GooglePayload {
  idToken: string
}

export interface AuthResponse {
  token: string
  user: {
    id: string
    email: string
    firstName: string
    lastName: string
  }
}
