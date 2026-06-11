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

function readNestedError(data: unknown): {
  code?: string
  message?: string
  details?: unknown
} | undefined {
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
    details: record.details,
  }
}

function readMessage(data: unknown, fallback: string): string {
  const nested = readNestedError(data)
  if (nested?.message?.trim()) {
    return nested.message
  }

  if (data && typeof data === 'object' && 'error' in data) {
    const errorValue = (data as Record<string, unknown>).error
    if (typeof errorValue === 'string' && errorValue.trim()) {
      return errorValue
    }
  }

  return fallback
}

function readFieldErrors(data: unknown): Record<string, string> | undefined {
  const nested = readNestedError(data)
  if (!Array.isArray(nested?.details)) {
    return undefined
  }

  const fieldErrors: Record<string, string> = {}
  for (const item of nested.details) {
    if (!item || typeof item !== 'object') continue
    const record = item as Record<string, unknown>
    const field = typeof record.field === 'string' ? record.field : undefined
    const constraints = record.constraints
    if (!field || !constraints || typeof constraints !== 'object') continue
    const firstMessage = Object.values(constraints as Record<string, unknown>).find(
      value => typeof value === 'string',
    )
    if (typeof firstMessage === 'string') {
      fieldErrors[field] = firstMessage
    }
  }

  return Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined
}

function readAttemptsLeft(data: unknown): number | undefined {
  if (!data || typeof data !== 'object') {
    return undefined
  }

  const nested = readNestedError(data)
  const details = nested?.details
  if (details && typeof details === 'object' && 'attemptsLeft' in details) {
    const value = (details as Record<string, unknown>).attemptsLeft
    return typeof value === 'number' ? value : undefined
  }

  const topLevel = (data as Record<string, unknown>).attemptsLeft
  return typeof topLevel === 'number' ? topLevel : undefined
}

function readCode(data: unknown): string | undefined {
  const nested = readNestedError(data)
  if (nested?.code?.trim()) {
    return nested.code
  }

  if (data && typeof data === 'object' && 'code' in data) {
    const candidate = (data as Record<string, unknown>).code
    if (typeof candidate === 'string' && candidate.trim()) {
      return candidate
    }
  }

  return undefined
}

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
