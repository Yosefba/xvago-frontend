import assert from 'node:assert/strict'
import test from 'node:test'
import { decodeSseEvent } from './utils'

test('decodes canonical run item events', () => {
  const event = decodeSseEvent({
    event: 'run.item.delta',
    data: JSON.stringify({
      runId: 'run-1',
      itemId: 'item-1',
      seq: 2,
      type: 'assistant_text',
      delta: 'hello',
    }),
  })

  assert.deepEqual(event, {
    type: 'run.item.delta',
    data: {
      runId: 'run-1',
      itemId: 'item-1',
      seq: 2,
      type: 'assistant_text',
      delta: 'hello',
      content: undefined,
    },
  })
})

test('ignores removed legacy visible-state events', () => {
  for (const event of ['status', 'run.progress', 'message.assistant.delta', 'message.tool.result']) {
    assert.equal(decodeSseEvent({ event, data: '{}' }), null)
  }
})
