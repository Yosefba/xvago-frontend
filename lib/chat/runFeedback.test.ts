import assert from 'node:assert/strict'
import test from 'node:test'
import { getOptimisticFeedback, getSingleArtifactId } from './runFeedback'
import type { RunTimelineItem } from '../../types/chat'

const artifact = (id: string, artifactId: string): RunTimelineItem => ({
  id,
  runId: 'run-1',
  seq: 1,
  type: 'artifact',
  status: 'completed',
  artifactId,
})

test('associates feedback only when a run has exactly one artifact', () => {
  assert.equal(getSingleArtifactId([artifact('item-1', 'artifact-1')]), 'artifact-1')
  assert.equal(
    getSingleArtifactId([
      artifact('item-1', 'artifact-1'),
      artifact('item-2', 'artifact-2'),
    ]),
    null
  )
})

test('optimistic feedback toggles and replaces values without losing rollback input', () => {
  const previous = { value: 'up' as const, artifactId: 'artifact-1' }
  assert.equal(getOptimisticFeedback(previous, 'up', 'artifact-1'), null)
  assert.deepEqual(getOptimisticFeedback(previous, 'down', 'artifact-1'), {
    value: 'down',
    artifactId: 'artifact-1',
  })
  assert.deepEqual(previous, { value: 'up', artifactId: 'artifact-1' })
})
