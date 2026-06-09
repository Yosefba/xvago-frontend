// utils/errorHandler.ts
import { HttpError } from '@/lib/api/client'

type ParsedError = {
  message: string
  status?: number
  attemptsLeft?: number
  code?: string
  fieldErrors?: Record<string, string>
}

const DEFAULT_ERROR_MESSAGE = 'Something went wrong'

function readNestedError(data: unknown): { code?: string; message?: string } | undefined {
  if (!data || typeof data !== 'object' || !('error' in data)) {
    return undefined
  }

  const nested = (data as Record<string, unknown>).error
  if (!nested || typeof nested !== 'object') {
    return undefined
  }

  const record = nested as Record<string, unknown>
  return {
    code: typeof record.code === 'string' ? record.code : undefined,
    message: typeof record.message === 'string' ? record.message : undefined,
  }
}

function readMessage(data: unknown, fallback: string): string {
  if (data && typeof data === 'object') {
    const nested = readNestedError(data)
    if (nested?.message?.trim()) {
      return nested.message
    }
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

  const nested = readNestedError(data)
  if (nested?.code?.trim()) {
    return nested.code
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

  if (error instanceof Error) {
    return { message: error.message || DEFAULT_ERROR_MESSAGE }
  }

  return { message: DEFAULT_ERROR_MESSAGE }
}
