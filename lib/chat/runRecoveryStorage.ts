export type ChatRunInputKind = 'text' | 'voice'

export interface StoredRunRecovery {
  chatId: string
  runId: string
  assistantMessageId: string | null
  inputKind: ChatRunInputKind
  lastEventId: string | null
}

const STORAGE_KEY = 'xvago.chatRunRecovery.v1'
const CURSOR_WRITE_INTERVAL_MS = 250

let pendingRecovery: StoredRunRecovery | null = null
let writeTimer: ReturnType<typeof setTimeout> | null = null

function isStoredRunRecovery(value: unknown): value is StoredRunRecovery {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<StoredRunRecovery>
  return (
    typeof candidate.chatId === 'string' &&
    typeof candidate.runId === 'string' &&
    (candidate.inputKind === 'text' || candidate.inputKind === 'voice')
  )
}

function persistPendingRecovery(): void {
  if (typeof window === 'undefined' || !pendingRecovery) return
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(pendingRecovery))
  pendingRecovery = null
}

export function readRunRecovery(): StoredRunRecovery | null {
  if (typeof window === 'undefined') return null
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null')
    return isStoredRunRecovery(value) ? value : null
  } catch {
    return null
  }
}

export function writeRunRecovery(
  value: StoredRunRecovery,
  options: { immediate?: boolean } = {}
): void {
  if (typeof window === 'undefined') return
  pendingRecovery = value
  if (options.immediate) {
    flushRunRecovery()
    return
  }
  if (writeTimer) return
  writeTimer = setTimeout(() => {
    writeTimer = null
    persistPendingRecovery()
  }, CURSOR_WRITE_INTERVAL_MS)
}

export function flushRunRecovery(): void {
  if (writeTimer) clearTimeout(writeTimer)
  writeTimer = null
  persistPendingRecovery()
}

export function clearRunRecovery(runId?: string): void {
  if (typeof window === 'undefined') return
  if (writeTimer) clearTimeout(writeTimer)
  writeTimer = null
  pendingRecovery = null
  const current = readRunRecovery()
  if (!runId || current?.runId === runId) {
    sessionStorage.removeItem(STORAGE_KEY)
  }
}
