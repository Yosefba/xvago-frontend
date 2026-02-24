// lib/api/auth.ts
import { http } from './client'
import type { AuthResponse, LoginPayload, SignUpPayload, GooglePayload, User } from './types'
import {
  normalizeCurrency,
  normalizeCurrencySource,
  type CurrencySource,
  type SupportedCurrency,
} from '@/lib/currency/constants'

/** ----------------- EMAIL / PASSWORD ----------------- */
export const loginOrSignupWithEmail = async (
  payload: LoginPayload | SignUpPayload
): Promise<AuthResponse> => {
  const endpoint = 'firstName' in payload ? '/auth/email' : '/auth/email'
  const { data } = await http.post<AuthResponse>(endpoint, payload)
  return data
}

/** ----------------- GOOGLE ----------------- */
export const loginWithGoogle = async (payload: GooglePayload): Promise<AuthResponse> => {
  const { data } = await http.post<AuthResponse>('/auth/google', payload)
  return data
}

/** ----------------- OTP PASSWORDLESS ----------------- */
export const sendOTP = async (email: string): Promise<{ message: string }> => {
  const { data } = await http.post<{ message: string }>('/auth/otp/send', { email })
  return data
}

export const verifyOTP = async (
  email: string,
  code: string
): Promise<{ isNewUser: boolean; signupToken?: string; message?: string; user?: AuthResponse['user'] }> => {
  const { data } = await http.post<{
    isNewUser: boolean
    signupToken?: string
    message?: string
    user?: AuthResponse['user']
  }>('/auth/otp/verify', {
    email,
    code,
  })
  return data
}

export const completeSignup = async (
  signupToken: string,
  firstName: string,
  lastName: string
): Promise<AuthResponse> => {
  const { data } = await http.post<AuthResponse>('/auth/otp/complete', {
    signupToken,
    firstName,
    lastName,
  })
  return data
}

/** ----------------- PROFILE UPDATE ----------------- */
export const updateProfile = async (
  profileData: Partial<Pick<User, 'firstName' | 'lastName' | 'phone'>>
): Promise<User> => {
  const { data } = await http.put<User>('/auth/profile', profileData)
  return data
}

/** ----------------- GET CURRENT USER ----------------- */
export const getCurrentUser = async (): Promise<User> => {
  const { data } = await http.get<User>('/auth/me')
  return data
}

/** ----------------- CURRENCY PREFERENCE ----------------- */
export interface UpdateCurrencyPreferenceResponse {
  currency: SupportedCurrency
  source: CurrencySource
  persistedToProfile: boolean
}

export const updateCurrencyPreference = async (
  currency: string
): Promise<UpdateCurrencyPreferenceResponse> => {
  const normalizedCurrency = normalizeCurrency(currency)
  const { data } = await http.put<UpdateCurrencyPreferenceResponse>('/auth/preferences/currency', {
    currency: normalizedCurrency,
  })
  return {
    ...data,
    currency: normalizeCurrency(data.currency),
    source: normalizeCurrencySource(data.source),
  }
}

/** ----------------- LOGOUT ----------------- */
export const logout = async (): Promise<void> => {
  await http.post('/auth/logout')
}
