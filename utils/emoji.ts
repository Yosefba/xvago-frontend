/**
 * Converts an emoji string to its unicode codepoint hex string.
 * This is required to fetch assets from the Noto Emoji CDN.
 * 
 * Example: '🔥' -> '1f525'
 */
export function toCodePoint(emoji: string): string {
  return Array.from(emoji)
    .map((c) => c.codePointAt(0)?.toString(16))
    .join('-')
}

export const NOTO_EMOJI_CDN_BASE = 'https://fonts.gstatic.com/s/e/notoemoji/latest'
