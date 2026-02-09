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

const DEFAULT_AUTH_ERROR = 'Something went wrong. Please try again.'

export function AuthFormContent({ onSuccess, enableGoogleAuth = true }: AuthFormContentProps) {
  const [step, setStep] = useState<AuthStep>('email')
  const [email, setEmail] = useState('')
  const [attemptsLeft, setAttemptsLeft] = useState(3)
  const { setUser } = useAuth()
  const { enqueueSnackbar } = useSnackbar()
  const t = useTranslations('auth.otp')

  const handleSuccess = () => {
    onSuccess?.()
  }

  /** Step 1: Send OTP */
  const handleSendOTP = async (emailInput: string) => {
    try {
      await sendOTP(emailInput)
      setEmail(emailInput)
      setAttemptsLeft(3)
      setStep('code')
      enqueueSnackbar(t('codeSent'), { variant: 'success' })
    } catch (err) {
      const { message } = parseApiError(err)
      enqueueSnackbar(message, { variant: 'error' })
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
        setStep('name')
      } else {
        if (result.user) {
          setUser(result.user)
        }
        handleSuccess()
      }
    } catch (err: unknown) {
      const { message, attemptsLeft: nextAttemptsLeft } = parseApiError(err)

      if (typeof nextAttemptsLeft === 'number') {
        setAttemptsLeft(nextAttemptsLeft)
      } else {
        setAttemptsLeft(prev => Math.max(0, prev - 1))
      }

      enqueueSnackbar(message, { variant: 'error' })
      throw err
    }
  }

  /** Step 3: Complete Signup */
  const handleCompleteSignup = async (firstName: string, lastName: string) => {
    try {
      const result = await completeSignup(email, firstName, lastName)
      setUser(result.user)
      enqueueSnackbar(t('accountCreated'), { variant: 'success' })
      handleSuccess()
    } catch (err) {
      const { message } = parseApiError(err)
      enqueueSnackbar(message, { variant: 'error' })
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
      setAttemptsLeft(3)
      enqueueSnackbar(t('newCodeSent'), { variant: 'success' })
    } catch (err) {
      const { message } = parseApiError(err)
      enqueueSnackbar(message, { variant: 'error' })
      throw err
    }
  }

  /** Google Sign-in */
  const handleGoogleSuccess = async (credentialResponse: { credential?: string }) => {
    const idToken = credentialResponse?.credential
    if (!idToken) {
      enqueueSnackbar(t('googleMissingToken'), { variant: 'error' })
      return
    }

    const payload: GooglePayload = { idToken }
    try {
      const resp = await loginWithGoogle(payload)
      setUser(resp.user)
      handleSuccess()
    } catch (err) {
      const { message } = parseApiError(err)
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const handleGoogleError = () => {
    enqueueSnackbar(t('googleFailed'), { variant: 'error' })
  }

  return (
    <div className="w-full px-1">
      {step === 'email' && (
        <EmailStep
          enableGoogleAuth={enableGoogleAuth}
          onSubmit={handleSendOTP}
          onGoogleSuccess={handleGoogleSuccess}
          onGoogleError={handleGoogleError}
        />
      )}

      {step === 'code' && (
        <CodeStep
          email={email}
          onSubmit={handleVerifyOTP}
          onResend={handleResendOTP}
          onBack={() => {
            setStep('email')
            setAttemptsLeft(3)
          }}
          attemptsLeft={attemptsLeft}
        />
      )}

      {step === 'name' && <NameStep email={email} onSubmit={handleCompleteSignup} />}
    </div>
  )
}
