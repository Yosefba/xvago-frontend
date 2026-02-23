// utils/errorHandler.ts
import { AxiosError } from 'axios'
import { HttpError } from '@/lib/api/client'

type ParsedError = {
  message: string
  status?: number
  attemptsLeft?: number
  code?: string
  fieldErrors?: Record<string, string>
}

const DEFAULT_ERROR_MESSAGE = 'Something went wrong'

function readMessage(data: unknown, fallback: string): string {
  if (data && typeof data === 'object') {
    if ('message' in data && typeof data.message === 'string' && data.message.trim()) {
      return data.message
    }
    if ('error' in data && typeof data.error === 'string' && data.error.trim()) {
      return data.error
    }
  }
  return fallback
}

function readFieldErrors(data: unknown): Record<string, string> | undefined {
  if (!data || typeof data !== 'object' || !('errors' in data) || !data.errors) {
    return undefined
  }
  return data.errors as Record<string, string>
}

function readAttemptsLeft(data: unknown): number | undefined {
  if (!data || typeof data !== 'object' || !('attemptsLeft' in data)) {
    return undefined
  }
  const value = data.attemptsLeft
  return typeof value === 'number' ? value : undefined
}

function readCode(data: unknown): string | undefined {
  if (!data || typeof data !== 'object') {
    return undefined
  }

  const candidate = (data as Record<string, unknown>).code
  if (typeof candidate === 'string' && candidate.trim()) {
    return candidate
  }

  const errorCode = (data as Record<string, unknown>).errorCode
  if (typeof errorCode === 'string' && errorCode.trim()) {
    return errorCode
  }

  return undefined
}

/**
 * Extract a user-friendly error message from either:
 * - fetch client `HttpError` (`status`, `data`)
 * - legacy Axios errors (`response.data`)
 * - unknown thrown values.
 */
export const parseApiError = (error: unknown): ParsedError => {
  if (error instanceof HttpError) {
    const fieldErrors = readFieldErrors(error.data)
    return {
      message: readMessage(error.data, error.message || DEFAULT_ERROR_MESSAGE),
      status: error.status,
      attemptsLeft: readAttemptsLeft(error.data),
      code: readCode(error.data),
      ...(fieldErrors ? { fieldErrors } : {}),
    }
  }

  if (error instanceof AxiosError) {
    const responseData = error.response?.data
    const fieldErrors = readFieldErrors(responseData)

    return {
      message: readMessage(responseData, error.message || DEFAULT_ERROR_MESSAGE),
      status: error.response?.status,
      attemptsLeft: readAttemptsLeft(responseData),
      code: readCode(responseData),
      ...(fieldErrors ? { fieldErrors } : {}),
    }
  }

  if (error instanceof Error) {
    return { message: error.message || DEFAULT_ERROR_MESSAGE }
  }

  return { message: DEFAULT_ERROR_MESSAGE }
}

// Backward-compatible export for existing imports.
export const parseAxiosError = parseApiError
