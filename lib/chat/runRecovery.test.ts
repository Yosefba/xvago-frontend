import assert from 'node:assert/strict'
import test from 'node:test'
import { recoverRunReplay } from './runRecovery'

interface Status {
  active: boolean
  checkpoint: string | null
}

const activeStatus = (active = true): Status => ({ active, checkpoint: null })

test('advances the replay cursor only after successful event application', async () => {
  const controller = new AbortController()
  const cursors: string[] = []
  let attempts = 0
  let applyAttempts = 0

  await recoverRunReplay<string, Status>({
    initialLastEventId: null,
    signal: controller.signal,
    stream: async (cursor, onEvent) => {
      attempts += 1
      assert.equal(cursor, null)
      await onEvent('delta', '1000-1')
    },
    applyEvent: async () => {
      applyAttempts += 1
      throw new Error('reducer failed')
    },
    refreshHistory: async () => undefined,
    getStatus: async () => activeStatus(false),
    applyStatus: async () => undefined,
    isStatusActive: status => status.active,
    getCheckpointEventId: status => status.checkpoint,
    isReplayUnavailable: () => false,
    onCursor: cursor => cursors.push(cursor),
    onTerminal: () => undefined,
    wait: async () => undefined,
  })

  assert.equal(attempts, 1)
  assert.equal(applyAttempts, 1)
  assert.deepEqual(cursors, [])
})

test('refreshes durable history when replay ends without a terminal event', async () => {
  const controller = new AbortController()
  const refreshReasons: string[] = []

  await recoverRunReplay<string, Status>({
    initialLastEventId: '1000-1',
    signal: controller.signal,
    stream: async () => undefined,
    applyEvent: async () => false,
    refreshHistory: async reason => {
      refreshReasons.push(reason)
    },
    getStatus: async () => activeStatus(false),
    applyStatus: async () => undefined,
    isStatusActive: status => status.active,
    getCheckpointEventId: status => status.checkpoint,
    isReplayUnavailable: () => false,
    onCursor: () => undefined,
    onTerminal: () => undefined,
    wait: async () => undefined,
  })

  assert.deepEqual(refreshReasons, ['replay-ended-without-terminal'])
})

test('reconnects from the last applied cursor without duplicating events', async () => {
  const controller = new AbortController()
  const streamCursors: Array<string | null> = []
  const applied: string[] = []
  let attempt = 0

  await recoverRunReplay<string, Status>({
    initialLastEventId: null,
    signal: controller.signal,
    stream: async (cursor, onEvent) => {
      streamCursors.push(cursor)
      attempt += 1
      if (attempt === 1) {
        await onEvent('delta', '1000-1')
        throw new Error('network lost')
      }
      await onEvent('terminal', '1000-2')
    },
    applyEvent: async event => {
      applied.push(event)
      return event === 'terminal'
    },
    refreshHistory: async () => undefined,
    getStatus: async () => activeStatus(),
    applyStatus: async () => undefined,
    isStatusActive: status => status.active,
    getCheckpointEventId: status => status.checkpoint,
    isReplayUnavailable: () => false,
    onCursor: () => undefined,
    onTerminal: () => undefined,
    wait: async () => undefined,
  })

  assert.deepEqual(streamCursors, [null, '1000-1'])
  assert.deepEqual(applied, ['delta', 'terminal'])
})

test('falls back to durable history when replay has expired', async () => {
  const controller = new AbortController()
  const refreshReasons: string[] = []
  let terminalReconciled = false

  await recoverRunReplay<string, Status>({
    initialLastEventId: '1000-1',
    signal: controller.signal,
    stream: async () => {
      throw new Error('replay unavailable')
    },
    applyEvent: async () => false,
    refreshHistory: async reason => {
      refreshReasons.push(reason)
    },
    getStatus: async () => activeStatus(false),
    applyStatus: async () => undefined,
    isStatusActive: status => status.active,
    getCheckpointEventId: status => status.checkpoint,
    isReplayUnavailable: () => true,
    onCursor: () => undefined,
    onTerminal: () => {
      terminalReconciled = true
    },
    wait: async () => undefined,
  })

  assert.deepEqual(refreshReasons, ['replay-unavailable'])
  assert.equal(terminalReconciled, true)
})

test('hydrates durable history when polling discovers a missed terminal event', async () => {
  const controller = new AbortController()
  const refreshReasons: string[] = []

  await recoverRunReplay<string, Status>({
    initialLastEventId: '1000-1',
    signal: controller.signal,
    stream: async () => {
      throw new Error('connection reset')
    },
    applyEvent: async () => false,
    refreshHistory: async reason => {
      refreshReasons.push(reason)
    },
    getStatus: async () => activeStatus(false),
    applyStatus: async () => undefined,
    isStatusActive: status => status.active,
    getCheckpointEventId: status => status.checkpoint,
    isReplayUnavailable: () => false,
    onCursor: () => undefined,
    onTerminal: () => undefined,
    wait: async () => undefined,
  })

  assert.deepEqual(refreshReasons, ['replay-ended-without-terminal'])
})
