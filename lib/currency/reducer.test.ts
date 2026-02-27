import assert from 'node:assert/strict'
import test from 'node:test'
import { DEFAULT_CURRENCY } from '@/lib/currency/constants'
import {
  applyBackendResolution,
  applyBootstrapSnapshot,
  applyUserConfirmedChange,
  shouldIncrementRevision,
} from '@/lib/currency/reducer'
import type { CurrencyState } from '@/lib/currency/model'

function makeState(partial?: Partial<CurrencyState>): CurrencyState {
  return {
    selectedCurrency: DEFAULT_CURRENCY,
    currencySource: 'default',
    currencyRevision: 0,
    ...partial,
  }
}

test('manual source is not overridden by lower-priority backend source', () => {
  const current = makeState({
    selectedCurrency: 'USD',
    currencySource: 'manual',
    currencyRevision: 4,
  })

  const next = applyBackendResolution(current, {
    currency: 'GBP',
    source: 'auto_cookie',
  })

  assert.deepEqual(next, current)
})

test('bootstrap accepts override cookie when current source is lower priority', () => {
  const current = makeState({
    selectedCurrency: 'EUR',
    currencySource: 'default',
    currencyRevision: 0,
  })

  const next = applyBootstrapSnapshot(current, {
    selectedCurrency: 'usd',
    currencySource: 'override_cookie',
  })

  assert.equal(next.selectedCurrency, 'USD')
  assert.equal(next.currencySource, 'override_cookie')
  assert.equal(next.currencyRevision, 0)
})

test('user-confirmed malformed currency normalizes to default currency', () => {
  const current = makeState({
    selectedCurrency: 'USD',
    currencySource: 'default',
    currencyRevision: 2,
  })

  const next = applyUserConfirmedChange(current, {
    currency: '???',
    source: 'manual',
  })

  assert.equal(next.selectedCurrency, DEFAULT_CURRENCY)
  assert.equal(next.currencySource, 'manual')
  assert.equal(next.currencyRevision, 3)
})

test('currencyRevision increments only for user_action currency changes', () => {
  const previous = makeState({
    selectedCurrency: 'EUR',
    currencySource: 'default',
    currencyRevision: 1,
  })

  const userActionState = makeState({
    selectedCurrency: 'USD',
    currencySource: 'manual',
    currencyRevision: 1,
  })

  const backendState = makeState({
    selectedCurrency: 'USD',
    currencySource: 'profile',
    currencyRevision: 1,
  })

  assert.equal(shouldIncrementRevision(previous, userActionState, 'user_action'), true)
  assert.equal(shouldIncrementRevision(previous, backendState, 'backend_response'), false)
  assert.equal(shouldIncrementRevision(previous, previous, 'user_action'), false)
})

test('no-op backend transition returns same state reference', () => {
  const current = makeState({
    selectedCurrency: 'USD',
    currencySource: 'manual',
    currencyRevision: 3,
  })

  const next = applyBackendResolution(current, {
    currency: 'usd',
    source: 'manual',
  })

  assert.equal(next, current)
})
