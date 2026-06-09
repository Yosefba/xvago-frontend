export function unwrapApiData<T>(payload: T): T {
  if (!payload || typeof payload !== 'object') {
    return payload
  }

  if ('data' in payload && payload.data !== undefined && payload.data !== null) {
    return payload.data as T
  }

  return payload
}
