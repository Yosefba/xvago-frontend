import { http } from './client'
import type { AuthSuccessResponse, LoginPayload, SignUpPayload, User } from './types'
import {
  normalizeCurrency,
  type SupportedCurrency,
} from '@/lib/currency/constants'

export type VerifyOtpResponse =
  | {
      isNewUser: true
      signupToken: string
      message?: string
    }
  | {
      isNewUser?: false
      user: AuthSuccessResponse['user']
    }

/** ----------------- EMAIL / PASSWORD ----------------- */
export const loginOrSignupWithEmail = async (
  payload: LoginPayload | SignUpPayload
): Promise<AuthSuccessResponse> => {
  const endpoint = 'firstName' in payload ? '/auth/email' : '/auth/email'
  const { data } = await http.post<AuthSuccessResponse>(endpoint, payload)
  return data
}

/** ----------------- GOOGLE OAUTH REDIRECT ----------------- */
const DEFAULT_GOOGLE_AUTH_START_PATH = '/api/auth/google/start'

function sanitizeReturnPath(returnTo: string): string | undefined {
  if (!returnTo.startsWith('/') || returnTo.startsWith('//')) {
    return undefined
  }

  return returnTo
}

/**
 * Start classic Google OAuth redirect flow via backend.
 * Backend should handle state + PKCE + code exchange and then return to `returnTo`.
 */
export const startGoogleOAuthLogin = (returnTo?: string): void => {
  if (typeof window === 'undefined') {
    return
  }

  const fallbackReturnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`
  const safeReturnTo = sanitizeReturnPath(returnTo ?? '') ?? fallbackReturnTo
  const startPath = process.env.NEXT_PUBLIC_GOOGLE_AUTH_START_PATH?.trim() || DEFAULT_GOOGLE_AUTH_START_PATH

  const startUrl = new URL(startPath, window.location.origin)
  startUrl.searchParams.set('returnTo', safeReturnTo)

  window.location.assign(startUrl.toString())
}

/** ----------------- OTP PASSWORDLESS ----------------- */
export const sendOTP = async (email: string): Promise<{ message: string }> => {
  const { data } = await http.post<{ code: string; message: string }>('/auth/otp/send', { email })
  return { message: data.message }
}

export const verifyOTP = async (email: string, code: string): Promise<VerifyOtpResponse> => {
  const { data } = await http.post<VerifyOtpResponse>('/auth/otp/verify', { email, code })
  return data
}

export const completeSignup = async (
  signupToken: string,
  firstName: string,
  lastName: string
): Promise<AuthSuccessResponse> => {
  const { data } = await http.post<AuthSuccessResponse>('/auth/otp/complete', {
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

/** ----------------- LITEAPI SSO ----------------- */
export interface LiteApiSsoLinkResponse {
  loginUrl: string
}

export const createLiteApiSsoLink = async (
  redirectUrl = '/hotels'
): Promise<LiteApiSsoLinkResponse> => {
  const { data } = await http.post<LiteApiSsoLinkResponse>('/auth/liteapi-sso/link', {
    redirectUrl,
  })
  return data
}

/** ----------------- CURRENCY PREFERENCE ----------------- */
export interface UpdateCurrencyPreferenceResponse {
  currency: SupportedCurrency
  persistedToProfile?: boolean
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
  }
}

/** ----------------- LOGOUT ----------------- */
export const logout = async (): Promise<void> => {
  await http.post('/auth/logout')
}
