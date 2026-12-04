import crypto from 'crypto';

/**
 * Creates a URL-friendly slug that preserves Bengali Unicode characters alongside ASCII.
 */
export const createSlug = (text: string, appendRandomSuffix = false): string => {
  const cleaned = text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\u0980-\u09FF\s-]+/gu, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const base = cleaned || 'item';
  if (!appendRandomSuffix) {
    return base;
  }
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base}-${suffix}`;
};
