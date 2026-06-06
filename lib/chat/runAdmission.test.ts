import test from 'node:test'
import assert from 'node:assert/strict'
import { classifyRunAdmissionConflict } from './runAdmission'

test('adopts active and idempotently replayed runs', () => {
  assert.deepEqual(
    classifyRunAdmissionConflict({ code: 'ACTIVE_RUN_EXISTS', runId: 'run-active' }),
    { action: 'adopt', code: 'ACTIVE_RUN_EXISTS', runId: 'run-active' }
  )
  assert.deepEqual(
    classifyRunAdmissionConflict({ code: 'RUN_ALREADY_EXISTS', runId: 'run-existing' }),
    { action: 'adopt', code: 'RUN_ALREADY_EXISTS', runId: 'run-existing' }
  )
})

test('does not adopt a reused idempotency key', () => {
  assert.deepEqual(
    classifyRunAdmissionConflict({ code: 'IDEMPOTENCY_KEY_REUSED', runId: 'run-other' }),
    { action: 'reject', code: 'IDEMPOTENCY_KEY_REUSED', runId: 'run-other' }
  )
})
