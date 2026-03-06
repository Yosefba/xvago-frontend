import assert from 'node:assert/strict'
import test from 'node:test'

import { formatCurrency } from '@/lib/currency/display'

function normalizeSpaces(value: string): string {
  return value.replace(/\u00A0/g, ' ')
}

test('formats supported currency using locale-aware output', () => {
  const result = formatCurrency(1234.5, 'USD', 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  assert.equal(result, '$1,234.50')
})

test('falls back to ISO + normalized number for invalid amount', () => {
  const result = formatCurrency('not-a-number', 'usd', 'en-US')

  assert.equal(result, 'USD 0')
})

test('formats unknown currency as ISO + localized number consistently', () => {
  const result = formatCurrency(12.3, 'ZZZ', 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  assert.equal(result, 'ZZZ 12.30')
})

test('keeps 0-2 dynamic precision behavior for primary totals', () => {
  const integerValue = formatCurrency(12, 'USD', 'en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
  const decimalValue = formatCurrency(12.5, 'USD', 'en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })

  assert.equal(integerValue, '$12')
  assert.equal(decimalValue, '$12.5')
})

test('keeps 2-decimal precision for tax-style formatting', () => {
  const result = formatCurrency(12.5, 'USD', 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  assert.equal(result, '$12.50')
})

test('supports ISO code display for comparison/list contexts', () => {
  const result = formatCurrency(12.5, 'USD', 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    currencyDisplay: 'code',
  })

  assert.equal(normalizeSpaces(result), 'USD 12.50')
})
