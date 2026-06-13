// Main components
export { AuthModal } from './AuthModal'
export { AuthFormContent } from './AuthFormContent'
export { AuthModalContainer } from './AuthModalContainer'

// Step components
export { EmailStep } from './steps/EmailStep'
export { CodeStep } from './steps/CodeStep'
export { NameStep } from './steps/NameStep'

// Hooks
export { useAuthFormState } from './hooks/useAuthFormState'
export { useCountdown } from './hooks/useCountdown'

// Types
export type {
  OTPStep,
  OTPEmailPayload,
  OTPCodePayload,
  OTPNamePayload,
} from './types'
export type { AuthSuccessResponse } from '@/lib/api/types'
