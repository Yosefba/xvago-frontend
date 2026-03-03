'use client'

import { useState } from 'react'

import { useSnackbar } from 'notistack'
import { useTranslations } from 'next-intl'

import { sendOTP, verifyOTP, completeSignup, loginWithGoogle } from '@/lib/api/auth'
import { useAuth } from '@/contexts/authContext'
import { parseApiError } from '@/utils/errorHandler'
import { EmailStep } from './steps/EmailStep'
import { CodeStep } from './steps/CodeStep'
import { NameStep } from './steps/NameStep'
import type { GooglePayload } from './types'

interface AuthFormContentProps {
  onSuccess?: () => void
  enableGoogleAuth?: boolean
}

type AuthStep = 'email' | 'code' | 'name'
type GoogleAuthErrorType = 'popup_failed_to_open' | 'popup_closed' | 'oauth_error' | 'unknown'
type GoogleCodeResponse = { code?: string }

const DEFAULT_AUTH_ERROR = 'Something went wrong. Please try again.'

export function AuthFormContent({ onSuccess, enableGoogleAuth = true }: AuthFormContentProps) {
  const [step, setStep] = useState<AuthStep>('email')
  const [email, setEmail] = useState('')
  const [signupToken, setSignupToken] = useState('')
  const [attemptsLeft, setAttemptsLeft] = useState(3)
  const { setUser } = useAuth()
  const { enqueueSnackbar } = useSnackbar()
  const t = useTranslations('auth.otp')

  const mapOtpErrorCode = (code?: string): string | undefined => {
    if (!code) return undefined

    const errorMessages: Record<string, string> = {
      invalid_signup_token: 'Your signup session is invalid. Please verify your code again.',
      expired_signup_token: 'Your signup session expired. Please request/verify a new code.',
      signup_token_used: 'This signup session was already used. Please verify again.',
      otp_expired_or_not_found: 'This code expired or was not found. Please request a new code.',
      otp_attempts_exceeded: 'Too many attempts. Please request a new code.',
      otp_invalid: 'The code is invalid. Please try again.',
      otp_send_rate_limited: 'Too many code requests. Please wait and try again.',
      otp_verify_rate_limited: 'Too many verification attempts. Please wait and try again.',
      otp_rate_limited: 'Too many OTP requests. Please wait and try again.',
    }

    return errorMessages[code]
  }

  const handleSuccess = () => {
    onSuccess?.()
  }

  const currentStep: AuthStep = step === 'name' && !signupToken ? 'code' : step

  /** Step 1: Send OTP */
  const handleSendOTP = async (emailInput: string) => {
    try {
      await sendOTP(emailInput)
      setEmail(emailInput)
      setSignupToken('')
      setAttemptsLeft(3)
      setStep('code')
      enqueueSnackbar(t('codeSent'), { variant: 'success' })
    } catch (err) {
      const { message, code } = parseApiError(err)
      enqueueSnackbar(mapOtpErrorCode(code) ?? message, { variant: 'error' })
      throw err
    }
  }

  /** Step 2: Verify OTP */
  const handleVerifyOTP = async (code: string) => {
    if (!email) {
      enqueueSnackbar(DEFAULT_AUTH_ERROR, { variant: 'error' })
      return
    }

    try {
      const result = await verifyOTP(email, code)

      if (result.isNewUser) {
        if (!result.signupToken) {
          enqueueSnackbar(DEFAULT_AUTH_ERROR, { variant: 'error' })
          setStep('code')
          return
        }

        setSignupToken(result.signupToken)
        setStep('name')
      } else {
        if (result.user) {
          setUser(result.user)
        }
        handleSuccess()
      }
    } catch (err: unknown) {
      const { message, code, attemptsLeft: nextAttemptsLeft } = parseApiError(err)
      const consumeAttemptCodes = new Set([
        'otp_expired_or_not_found',
        'otp_attempts_exceeded',
        'otp_invalid',
      ])

      if (typeof nextAttemptsLeft === 'number') {
        setAttemptsLeft(nextAttemptsLeft)
      } else if (!code || consumeAttemptCodes.has(code)) {
        setAttemptsLeft(prev => Math.max(0, prev - 1))
      }

      enqueueSnackbar(mapOtpErrorCode(code) ?? message, { variant: 'error' })
      throw err
    }
  }

  /** Step 3: Complete Signup */
  const handleCompleteSignup = async (firstName: string, lastName: string) => {
    if (!signupToken) {
      setStep('code')
      enqueueSnackbar('Your signup session expired. Please verify your code again.', {
        variant: 'error',
      })
      return
    }

    try {
      const result = await completeSignup(signupToken, firstName, lastName)
      setUser(result.user)
      setSignupToken('')
      enqueueSnackbar(t('accountCreated'), { variant: 'success' })
      handleSuccess()
    } catch (err) {
      const { message, code } = parseApiError(err)

      if (
        code === 'invalid_signup_token' ||
        code === 'expired_signup_token' ||
        code === 'signup_token_used'
      ) {
        setSignupToken('')
        setStep('code')
      }

      enqueueSnackbar(mapOtpErrorCode(code) ?? message, { variant: 'error' })
      throw err
    }
  }

  /** Resend OTP */
  const handleResendOTP = async () => {
    if (!email) {
      enqueueSnackbar(DEFAULT_AUTH_ERROR, { variant: 'error' })
      return
    }

    try {
      await sendOTP(email)
      setSignupToken('')
      setAttemptsLeft(3)
      enqueueSnackbar(t('newCodeSent'), { variant: 'success' })
    } catch (err) {
      const { message, code } = parseApiError(err)
      enqueueSnackbar(mapOtpErrorCode(code) ?? message, { variant: 'error' })
      throw err
    }
  }

  /** Google Sign-in */
  const handleGoogleSuccess = async (codeResponse: GoogleCodeResponse) => {
    const code = codeResponse?.code
    if (!code) {
      enqueueSnackbar(t('googleMissingToken'), { variant: 'error' })
      return
    }

    const payload: GooglePayload = { code }
    try {
      const resp = await loginWithGoogle(payload)
      setUser(resp.user)
      handleSuccess()
    } catch (err) {
      const { message } = parseApiError(err)
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const handleGoogleError = (errorType?: GoogleAuthErrorType) => {
    if (process.env.NODE_ENV !== 'production') {
      console.info('google_auth_error', errorType ?? 'unknown')
    }

    if (errorType === 'popup_closed') {
      enqueueSnackbar('Google sign-in popup was closed before completion.', { variant: 'error' })
      return
    }

    if (errorType === 'popup_failed_to_open') {
      enqueueSnackbar('Google sign-in popup failed to open. Please allow popups and try again.', {
        variant: 'error',
      })
      return
    }

    enqueueSnackbar(t('googleFailed'), { variant: 'error' })
  }

  return (
    <div className="w-full">
      {currentStep === 'email' && (
        <EmailStep
          enableGoogleAuth={enableGoogleAuth}
          onSubmit={handleSendOTP}
          onGoogleSuccess={handleGoogleSuccess}
          onGoogleError={handleGoogleError}
        />
      )}

      {currentStep === 'code' && (
        <CodeStep
          email={email}
          onSubmit={handleVerifyOTP}
          onResend={handleResendOTP}
          onBack={() => {
            setStep('email')
            setSignupToken('')
            setAttemptsLeft(3)
          }}
          attemptsLeft={attemptsLeft}
        />
      )}

      {currentStep === 'name' && signupToken && <NameStep email={email} onSubmit={handleCompleteSignup} />}
    </div>
  )
}
