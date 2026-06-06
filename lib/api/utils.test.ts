import assert from 'node:assert/strict'
import test from 'node:test'
import { decodeSseEvent, parseSseChunk } from './utils'

test('parses SSE event IDs across chunk boundaries', () => {
  const first = parseSseChunk('id: 1000-1\nevent: run.started\ndata: {"runId":"run-1"', '')
  assert.equal(first.events.length, 0)
  const second = parseSseChunk('\n\nid: 1000-2\nevent: run.completed\ndata: {}\n\n', first.leftover)
  assert.deepEqual(second.events, [
    { id: '1000-1', event: 'run.started', data: '{"runId":"run-1"' },
    { id: '1000-2', event: 'run.completed', data: '{}' },
  ])
})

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
