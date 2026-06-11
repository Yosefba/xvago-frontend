import assert from 'node:assert/strict'
import test from 'node:test'
import { unwrapApiData } from './unwrapApiData'

test('unwrapApiData returns nested data payload', () => {
  const payload = { data: { id: 'abc' } }
  assert.deepEqual(unwrapApiData(payload), { id: 'abc' })
})

test('unwrapApiData throws when data envelope is absent', () => {
  assert.throws(
    () => unwrapApiData({ id: 'legacy' }),
    /Expected API response envelope with data field/
  )
})
