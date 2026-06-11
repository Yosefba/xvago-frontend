import { unwrapApiData } from './unwrapApiData'

describe('unwrapApiData', () => {
  it('returns nested data payload', () => {
    const payload = { data: { id: 'abc' } }
    expect(unwrapApiData(payload)).toEqual({ id: 'abc' })
  })

  it('throws when data envelope is absent', () => {
    expect(() => unwrapApiData({ id: 'legacy' })).toThrow(
      'Expected API response envelope with data field',
    )
  })
})
