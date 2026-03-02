import assert from 'node:assert/strict'
import test from 'node:test'
import { resolveCurrencyContext } from '@/lib/currency/resolution'

test('account claim wins over cookie and geo', () => {
  const accountToken = [
    'header',
    Buffer.from(JSON.stringify({ preferredCurrency: 'GBP' })).toString('base64url'),
    'signature',
  ].join('.')

  const resolved = resolveCurrencyContext({
    authToken: accountToken,
    currencyCookie: 'USD',
    countryCode: 'DE',
  })

  assert.equal(resolved.currency, 'GBP')
  assert.equal(resolved.source, 'account')
})

test('cookie wins over geo when account is unavailable', () => {
  const resolved = resolveCurrencyContext({
    authToken: null,
    currencyCookie: 'JPY',
    countryCode: 'FR',
  })

  assert.equal(resolved.currency, 'JPY')
  assert.equal(resolved.source, 'cookie')
})

test('geo mapping is used when account and cookie are unavailable', () => {
  const resolved = resolveCurrencyContext({
    authToken: null,
    currencyCookie: null,
    countryCode: 'DE',
  })

  assert.equal(resolved.currency, 'EUR')
  assert.equal(resolved.source, 'geo')
})

test('default USD is used when all signals are unavailable', () => {
  const resolved = resolveCurrencyContext({
    authToken: null,
    currencyCookie: null,
    countryCode: 'ZZ',
  })

  assert.equal(resolved.currency, 'USD')
  assert.equal(resolved.source, 'default')
})
