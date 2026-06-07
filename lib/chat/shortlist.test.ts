import assert from 'node:assert/strict'
import test from 'node:test'
import type { ChatShortlistItem } from '@/lib/api/chat-shortlist'
import {
  addOptimisticShortlistItem,
  removeShortlistItem,
  replaceOptimisticShortlistItem,
  updateCompareSelection,
} from './shortlist'

const item = (id: string, supplierHotelId = id): ChatShortlistItem => ({
  id,
  chatId: 'chat-1',
  sourceRunId: 'run-1',
  sourceArtifactId: 'artifact-1',
  hotelId: supplierHotelId,
  supplierCode: 'liteapi',
  supplierHotelId,
  snapshot: { version: 1, name: `Hotel ${id}` },
  createdAt: '2026-06-07T10:00:00.000Z',
  updatedAt: '2026-06-07T10:00:00.000Z',
})

test('optimistic add is replaced by the canonical server item without duplication', () => {
  const optimistic = item('optimistic:hotel-1', 'hotel-1')
  const persisted = item('shortlist-1', 'hotel-1')
  const pending = addOptimisticShortlistItem([], optimistic)
  const settled = replaceOptimisticShortlistItem(pending, optimistic.id, persisted)

  assert.deepEqual(settled, [persisted])
})

test('optimistic removal can roll back from the preserved previous state', () => {
  const previous = [item('shortlist-1')]
  const pending = removeShortlistItem(previous, 'shortlist-1')

  assert.deepEqual(pending, [])
  assert.deepEqual(previous, [item('shortlist-1')])
})

test('comparison selection toggles items and never exceeds three hotels', () => {
  let selected: string[] = []
  selected = updateCompareSelection(selected, 'one')
  selected = updateCompareSelection(selected, 'two')
  selected = updateCompareSelection(selected, 'three')
  selected = updateCompareSelection(selected, 'four')
  assert.deepEqual(selected, ['one', 'two', 'three'])

  selected = updateCompareSelection(selected, 'two')
  assert.deepEqual(selected, ['one', 'three'])
})
