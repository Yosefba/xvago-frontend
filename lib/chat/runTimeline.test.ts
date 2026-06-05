import assert from 'node:assert/strict'
import test from 'node:test'
import { applyRunItemDelta, buildAssistantTextContent, mergeRunItem } from './runTimeline'
import type { RunTimelineItem } from '../../types/chat'

const artifact: RunTimelineItem = {
  id: 'artifact-1',
  runId: 'run-1',
  seq: 2,
  type: 'artifact',
  status: 'completed',
  content: { component: 'travel_artifact' },
}

const text: RunTimelineItem = {
  id: 'text-1',
  runId: 'run-1',
  seq: 3,
  type: 'assistant_text',
  status: 'streaming',
  content: { text: '' },
}

test('assistant deltas stay after an earlier artifact and retain every token', () => {
  const first = applyRunItemDelta([artifact, text], {
    runId: 'run-1',
    itemId: 'text-1',
    seq: 3,
    type: 'assistant_text',
    delta: 'Recommended',
  })
  const second = applyRunItemDelta(first ?? [], {
    runId: 'run-1',
    itemId: 'text-1',
    seq: 3,
    type: 'assistant_text',
    delta: ' next step',
  })

  assert.deepEqual(second?.map(item => item.id), ['artifact-1', 'text-1'])
  assert.equal(buildAssistantTextContent(second ?? []), 'Recommended next step')
})

test('progress history updates one existing timeline item', () => {
  const progress: RunTimelineItem = {
    id: 'progress-1',
    runId: 'run-1',
    seq: 1,
    type: 'progress',
    status: 'streaming',
    content: {
      current: { seq: 1, message: 'Reading your request' },
      history: [{ seq: 1, message: 'Reading your request' }],
    },
  }
  const content = {
    current: { seq: 2, message: 'Ranking hotels' },
    history: [
      { seq: 1, message: 'Reading your request' },
      { seq: 2, message: 'Ranking hotels' },
    ],
  }

  const items = applyRunItemDelta([progress], {
    runId: 'run-1',
    itemId: 'progress-1',
    seq: 1,
    type: 'progress',
    content,
  })

  assert.equal(items?.length, 1)
  assert.deepEqual(items?.[0]?.content, content)
})

test('completed and history-hydrated items replace live items by id', () => {
  const completedText = { ...text, status: 'completed', content: { text: 'Final answer' } }
  const merged = mergeRunItem([artifact, text], completedText)

  assert.deepEqual(merged.map(item => item.id), ['artifact-1', 'text-1'])
  assert.equal(buildAssistantTextContent(merged), 'Final answer')
})
