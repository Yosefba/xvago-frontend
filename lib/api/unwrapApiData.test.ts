import { unwrapApiData } from './unwrapApiData'

describe('unwrapApiData', () => {
  it('returns nested data when present', () => {
    const payload = { data: { id: 'abc' }, id: 'legacy' }
    expect(unwrapApiData(payload)).toEqual({ id: 'abc' })
  })

  it('returns legacy payload when data envelope is absent', () => {
    const payload = { id: 'legacy' }
    expect(unwrapApiData(payload)).toEqual({ id: 'legacy' })
  })
})
