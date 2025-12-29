import { create } from 'zustand'

import type { OTPStep } from '../types'

interface AuthFormState {
  // State
  step: OTPStep
  email: string
  attemptsLeft: number
  direction: 1 | -1

  // Actions
  setStep: (step: OTPStep, direction?: 1 | -1) => void
  setEmail: (email: string) => void
  setAttemptsLeft: (count: number) => void
  decrementAttempts: () => void
  goToCode: (email: string) => void
  goToName: () => void
  goBack: () => void
  reset: () => void
}

const initialState = {
  step: 'email' as OTPStep,
  email: '',
  attemptsLeft: 3,
  direction: 1 as const,
}

export const useAuthFormState = create<AuthFormState>((set) => ({
  ...initialState,

  setStep: (step, direction = 1) => set({ step, direction }),

  setEmail: (email) => set({ email }),

  setAttemptsLeft: (count) => set({ attemptsLeft: count }),

  decrementAttempts: () =>
    set((state) => ({ attemptsLeft: Math.max(0, state.attemptsLeft - 1) })),

  goToCode: (email) => set({ step: 'code', email, direction: 1 }),

  goToName: () => set({ step: 'name', direction: 1 }),

  goBack: () =>
    set((state) => ({
      step: state.step === 'name' ? 'code' : 'email',
      direction: -1,
      // Reset attempts when going back to email
      ...(state.step === 'code' ? { attemptsLeft: 3 } : {}),
    })),

  reset: () => set(initialState),
}))
