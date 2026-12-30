import type { IdentifierKind } from './types';

export const CIN_LENGTH = 21;
export const LLPIN_CANONICAL_LENGTH = 8; // e.g., AAA-1234 (7 alphanumeric + hyphen)

/**
 * Determines which validation pathway best explains a normalized identifier string.
 * This does NOT validate the string — it strictly routes it to the appropriate modular validator
 * so users receive the most accurate, specific segment-level diagnostics.
 */
export function classifyIdentifier(normalized: string): IdentifierKind {
  // Exact canonical foreign formats (checked before generic length checks)
  if (/^F\d{5}$/.test(normalized)) {
    return 'FCRN';
  }

  // Exact DIN / PAN / GSTIN hints when users accidentally paste adjacent Indian IDs
  if (/^\d{8}$/.test(normalized)) {
    return 'DIN_HINT';
  }
  if (/^[A-Z]{5}\d{4}[A-Z]$/.test(normalized)) {
    return 'PAN_HINT';
  }
  if (/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(normalized)) {
    return 'GSTIN_HINT';
  }

  // LLPIN candidate: 7-char hyphenless (AAA1234), 8-char with any separator (AAA-1234, AAA_1234, AAA 1234, AAA–1234),
  // or short alpha-separator-digit pattern (e.g., AA-1234, AAA-123, AAA-12345)
  if (
    /^[A-Z0-9]{3}[^A-Z0-9][A-Z0-9]{4}$/i.test(normalized) ||
    /^[A-Z]{3}\d{4}$/.test(normalized) ||
    /^[A-Z0-9]{2,4}[-–—_ /][0-9A-Z]{3,5}$/i.test(normalized)
  ) {
    return 'LLPIN';
  }

  // Near-FLLPIN candidate (F followed by 4–6 digits, not matching FCRN 5 digits)
  if (/^F\d{4}$/.test(normalized) || /^F\d{6}$/.test(normalized)) {
    return 'FLLPIN';
  }

  // CIN candidate: 21 chars, or close in length (>= 12 chars), or starts with typical CIN alpha+digits pattern
  if (
    normalized.length >= 12 ||
    /^[LU]\d{4,6}[A-Z]{0,2}/.test(normalized)
  ) {
    return 'CIN';
  }

  // Short ambiguous strings (e.g., "ABC12", "12345")
  return 'UNKNOWN';
}

/**
 * Finds all indices of characters that are not printable ASCII letters, digits, or hyphen.
 */
export function findUnsupportedChars(
  value: string,
  allowHyphen: boolean,
): Array<{ char: string; index: number }> {
  const unsupported: Array<{ char: string; index: number }> = [];
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i] ?? '';
    const isAsciiAlphaNum =
      (ch >= 'A' && ch <= 'Z') ||
      (ch >= 'a' && ch <= 'z') ||
      (ch >= '0' && ch <= '9');
    const isAllowedHyphen = allowHyphen && ch === '-';
    if (!isAsciiAlphaNum && !isAllowedHyphen) {
      unsupported.push({ char: ch, index: i });
    }
  }
  return unsupported;
}

export function formatCharLabel(ch: string): string {
  if (ch === ' ') return 'space';
  if (ch === '\t') return 'tab';
  if (ch === '–') return 'en-dash (–)';
  if (ch === '—') return 'em-dash (—)';
  if (/[^\x20-\x7E]/.test(ch)) {
    return `non-ASCII U+${ch.codePointAt(0)?.toString(16).toUpperCase().padStart(4, '0')}`;
  }
  return `"${ch}"`;
}
