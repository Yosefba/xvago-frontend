// lib/api/types.ts
import { z } from 'zod'
import type { SupportedCurrency } from '@/lib/currency/constants'

/** ------------------- ZOD SCHEMAS ------------------- */
export const baseSchema = z.object({
  email: z.string().email({ message: 'Invalid e‑mail address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
})

export const signUpSchema = baseSchema.extend({
  firstName: z.string().min(1, { message: 'First name required' }),
  lastName: z.string().min(1, { message: 'Last name required' }),
})

export const authSchemas = {
  login: baseSchema,
  signUp: signUpSchema,
}

/** ------------------- TS TYPES ------------------- */
export type LoginPayload = {
  email: string
  password: string
}

export type SignUpPayload = LoginPayload & {
  firstName: string
  lastName: string
}

export type GooglePayload = {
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

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  displayCurrency?: SupportedCurrency
}

/** ------------------- OTP SCHEMAS ------------------- */
export const otpEmailSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
})

export const otpCodeSchema = z.object({
  code: z
    .string()
    .length(6, { message: 'Code must be 6 digits' })
    .regex(/^\d+$/, { message: 'Code must contain only numbers' }),
})

export const otpNameSchema = z.object({
  firstName: z.string().min(1, { message: 'First name is required' }),
  lastName: z.string().min(1, { message: 'Last name is required' }),
})

export type OTPStep = 'email' | 'code' | 'name'
export type OTPEmailPayload = z.infer<typeof otpEmailSchema>
export type OTPCodePayload = z.infer<typeof otpCodeSchema>
export type OTPNamePayload = z.infer<typeof otpNameSchema>
