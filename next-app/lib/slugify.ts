/**
 * Generate a URL-friendly slug that keeps things stable for SEO and routing.
 * - Lowercases
 * - Removes diacritics
 * - Replaces non-alphanumeric with dashes
 * - Collapses repeated dashes
 */
export const slugify = (value: string): string => {
  if (!value) return 'hotel';

  const normalized = value
    .toString()
    .trim()
    .toLowerCase()
    // Remove diacritics
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    // Replace non-alphanumerics with dashes
    .replace(/[^a-z0-9]+/g, '-')
    // Trim leading/trailing dashes
    .replace(/^-+|-+$/g, '');

  return normalized || 'hotel';
};
