'use client'

import { useParams, useRouter } from 'next/navigation'
import { useSnackbar } from 'notistack'
import { AnimatePresence, motion } from 'framer-motion'
import { useLocale, useTranslations } from 'next-intl'

import { sendOTP, verifyOTP, completeSignup, loginWithGoogle } from '@/lib/api/auth'
import { useAuth } from '@/contexts/authContext'
import { parseAxiosError } from '@/utils/errorHandler'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { AUTH_FORM_CONFIG, slideVariants } from '@/lib/animations/authForm'

import { useAuthFormState } from './hooks/useAuthFormState'
import { EmailStep } from './steps/EmailStep'
import { CodeStep } from './steps/CodeStep'
import { NameStep } from './steps/NameStep'
import type { GooglePayload } from './types'

interface AuthFormContentProps {
  onSuccess?: () => void
}

export function AuthFormContent({ onSuccess }: AuthFormContentProps) {
  const {
    step,
    email,
    attemptsLeft,
    direction,
    goToCode,
    goToName,
    goBack,
    setAttemptsLeft,
    reset,
  } = useAuthFormState()

  const router = useRouter()
  const params = useParams()
  const locale = useLocale()
  const currentLocale = (params?.locale as string) || locale || 'en'
  const { setUser } = useAuth()
  const { enqueueSnackbar } = useSnackbar()
  const t = useTranslations('auth.otp')
  const prefersReducedMotion = useReducedMotion()

  // RTL-aware direction for slide animation
  const isRTL = locale === 'he'
  const animationDirection = isRTL ? -direction : direction

  const handleSuccess = () => {
    reset()
    if (onSuccess) {
      onSuccess()
    } else {
      router.push(`/${currentLocale}/`)
    }
  }

  /** Step 1: Send OTP */
  const handleSendOTP = async (emailInput: string) => {
    try {
      await sendOTP(emailInput)
      goToCode(emailInput)
      enqueueSnackbar(t('codeSent'), { variant: 'success' })
    } catch (err) {
      const { message } = parseAxiosError(err)
      enqueueSnackbar(message, { variant: 'error' })
      throw err
    }
  }

  /** Step 2: Verify OTP */
  const handleVerifyOTP = async (code: string) => {
    try {
      const result = await verifyOTP(email, code)

      if (result.isNewUser) {
        goToName()
      } else {
        if (result.user) {
          setUser(result.user)
        }
        handleSuccess()
      }
    } catch (err: unknown) {
      const { message } = parseAxiosError(err)

      // Handle rate limiting or attempt tracking
      if (
        err &&
        typeof err === 'object' &&
        'response' in err &&
        err.response &&
        typeof err.response === 'object' &&
        'data' in err.response &&
        err.response.data &&
        typeof err.response.data === 'object' &&
        'attemptsLeft' in err.response.data
      ) {
        setAttemptsLeft(err.response.data.attemptsLeft as number)
      } else {
        setAttemptsLeft(Math.max(0, attemptsLeft - 1))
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
      const { message } = parseAxiosError(err)
      enqueueSnackbar(message, { variant: 'error' })
      throw err
    }
  }

  /** Resend OTP */
  const handleResendOTP = async () => {
    try {
      await sendOTP(email)
      setAttemptsLeft(3)
      enqueueSnackbar(t('newCodeSent'), { variant: 'success' })
    } catch (err) {
      const { message } = parseAxiosError(err)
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
      const { message } = parseAxiosError(err)
      enqueueSnackbar(message, { variant: 'error' })
    }
  }

  const handleGoogleError = () => {
    enqueueSnackbar(t('googleFailed'), { variant: 'error' })
  }

  const transition = prefersReducedMotion ? AUTH_FORM_CONFIG.REDUCED_MOTION : AUTH_FORM_CONFIG.SLIDE

  return (
    <div className="relative w-full overflow-hidden px-1">
      <AnimatePresence mode="wait" custom={animationDirection} initial={false}>
        <motion.div
          key={step}
          custom={animationDirection}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={transition}
        >
          {step === 'email' && (
            <EmailStep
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
              onBack={goBack}
              attemptsLeft={attemptsLeft}
            />
          )}

          {step === 'name' && <NameStep email={email} onSubmit={handleCompleteSignup} />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
