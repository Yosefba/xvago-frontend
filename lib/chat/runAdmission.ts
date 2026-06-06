export type RunAdmissionConflict =
  | { action: 'adopt'; code: 'ACTIVE_RUN_EXISTS' | 'RUN_ALREADY_EXISTS'; runId: string }
  | { action: 'reject'; code: string | null; runId: string | null }

const readRunId = (data: Record<string, unknown>): string | null => {
  if (typeof data.runId === 'string' && data.runId.length > 0) return data.runId
  if (typeof data.activeRunId === 'string' && data.activeRunId.length > 0) {
    return data.activeRunId
  }
  if (data.activeRun && typeof data.activeRun === 'object') {
    const runId = (data.activeRun as Record<string, unknown>).runId
    if (typeof runId === 'string' && runId.length > 0) return runId
  }
  return null
}

export const classifyRunAdmissionConflict = (data: unknown): RunAdmissionConflict => {
  if (!data || typeof data !== 'object') {
    return { action: 'reject', code: null, runId: null }
  }

  const record = data as Record<string, unknown>
  const code = typeof record.code === 'string' ? record.code : null
  const runId = readRunId(record)

  if ((code === 'ACTIVE_RUN_EXISTS' || code === 'RUN_ALREADY_EXISTS') && runId) {
    return { action: 'adopt', code, runId }
  }
  return { action: 'reject', code, runId }
}
