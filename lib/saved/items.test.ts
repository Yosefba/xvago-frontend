import assert from 'node:assert/strict'
import test from 'node:test'
import type { SavedItem } from '@/lib/api/saved'
import {
  buildAttractionCanonicalKey,
  buildOptimisticSavedItem,
  buildSavedAttractionHref,
  buildSavedItemHref,
  buildSavedStayExternalUrl,
  buildStayCanonicalKey,
  parseAttractionCanonicalKey,
  parseStayCanonicalKey,
  removeSavedItemFromCache,
  updateSavedItemCollections,
  upsertSavedItemCache,
} from './items'

const stayItem: SavedItem = {
  id: 'saved-1',
  kind: 'stay',
  canonicalKey: 'stay:liteapi:supplier-1',
  sourceKind: 'chat_artifact',
  sourceChatId: null,
  sourceRunId: null,
  sourceArtifactId: 'artifact-1',
  snapshot: {
    version: 1,
    kind: 'stay',
    title: 'Hotel One',
  },
  collectionIds: [],
  createdAt: '2026-06-11T10:00:00.000Z',
  updatedAt: '2026-06-11T10:00:00.000Z',
}

test('builds canonical keys for current saved kinds', () => {
  assert.equal(buildStayCanonicalKey('liteapi', 'supplier-1'), 'stay:liteapi:supplier-1')
  assert.equal(buildAttractionCanonicalKey('place-1'), 'attraction:place-1')
})

test('parses canonical keys and builds saved item hrefs', () => {
  assert.deepEqual(parseStayCanonicalKey('stay:liteapi:supplier-1'), {
    supplierCode: 'liteapi',
    supplierHotelId: 'supplier-1',
  })
  assert.equal(parseAttractionCanonicalKey('attraction:place-1'), 'place-1')

  const staysUrl = new URL(buildSavedStayExternalUrl(stayItem, 'en') ?? '')
  assert.equal(staysUrl.origin, 'https://stays.xvago.com')
  assert.equal(staysUrl.pathname, '/hotels/supplier-1')

  const attractionItem: SavedItem = {
    ...stayItem,
    id: 'saved-2',
    kind: 'attraction',
    canonicalKey: 'attraction:place-1',
    sourceChatId: 'chat-42',
    snapshot: {
      version: 1,
      kind: 'attraction',
      title: 'Museum',
    },
  }

  assert.equal(buildSavedAttractionHref(attractionItem), '/chats/chat-42')
  assert.equal(buildSavedItemHref(stayItem), null)
  assert.equal(buildSavedItemHref(attractionItem), '/chats/chat-42')
})

test('optimistic saves do not create collection membership', () => {
  const item = buildOptimisticSavedItem({
    canonicalKey: 'stay:liteapi:supplier-1',
    sourceArtifactId: 'artifact-1',
    snapshot: {
      version: 1,
      kind: 'stay',
      title: 'Hotel One',
    },
  })

  assert.deepEqual(item.collectionIds, [])
})

test('upserts and removes saved item cache entries immutably', () => {
  const inserted = upsertSavedItemCache({}, stayItem)
  assert.deepEqual(inserted, { [stayItem.canonicalKey]: stayItem })

  const removed = removeSavedItemFromCache(inserted, stayItem.canonicalKey)
  assert.deepEqual(removed, {})
  assert.deepEqual(inserted, { [stayItem.canonicalKey]: stayItem })
})

test('updates collection ids for an existing saved item without mutating input', () => {
  const current = { [stayItem.canonicalKey]: stayItem }
  const updated = updateSavedItemCollections(current, 'saved-1', collectionIds => [
    ...collectionIds,
    'collection-2',
  ])

  assert.deepEqual(updated[stayItem.canonicalKey]?.collectionIds, ['collection-2'])
  assert.deepEqual(current[stayItem.canonicalKey]?.collectionIds, [])
})
