export function normalizeCaseInsensitiveKey(value: string): string {
  return value.trim().toLowerCase()
}

export function buildCaseInsensitiveLookup(values: Iterable<string>): Map<string, string> {
  return new Map(Array.from(values, value => [normalizeCaseInsensitiveKey(value), value] as const))
}

export function resolveCaseInsensitiveValue(
  lookup: Map<string, string>,
  ...candidates: string[]
): string | null {
  for (const candidate of candidates) {
    const resolved = lookup.get(normalizeCaseInsensitiveKey(candidate))
    if (resolved) return resolved
  }

  return null
}
