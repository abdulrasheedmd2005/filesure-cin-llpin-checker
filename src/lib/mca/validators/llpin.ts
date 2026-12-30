import { REFERENCE_SAMPLES } from '../data/samples';
import { LLPIN_CANONICAL_LENGTH, findUnsupportedChars, formatCharLabel } from '../classify';
import type { ParsedInputLine } from '../normalize';
import { NOT_ENCODED_LLPIN } from '../types';
import type { DecodedSegment, ValidationIssue, ValidationResult } from '../types';

const ALL_ALPHA_RE = /^[A-Z]+$/;
const ALL_DIGIT_RE = /^[0-9]+$/;

/**
 * Modular, independent segment-by-segment validator for Indian LLPINs (format: AAA-0000).
 *
 * CRITICAL: An Indian LLPIN does NOT encode listing status, state/UT, incorporation year,
 * industry classification, or company type beyond identifying an LLP. All non-encoded fields
 * explicitly return "Not encoded in LLPIN".
 */
export function validateLlpin(line: ParsedInputLine): ValidationResult {
  const value = line.normalized;
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const notes: ValidationIssue[] = [];
  const segments: DecodedSegment[] = [];
  let suggestion: string | undefined;

  if (line.wasNormalized) {
    notes.push({
      code: 'NORMALIZED_INPUT',
      severity: 'info',
      segment: 'Input',
      message: 'Outer whitespace trimmed and/or lowercase letters converted to uppercase.',
      detail: `Original: "${line.original}" → Normalized: "${value}"`,
    });
  }

  // Case A: Exact 7 alphanumeric characters with missing hyphen (e.g., AAA1234)
  if (value.length === 7 && /^[A-Z0-9]{7}$/.test(value)) {
    const prefix = value.slice(0, 3);
    const suffix = value.slice(3, 7);

    errors.push({
      code: 'LLPIN_MISSING_SEPARATOR',
      severity: 'error',
      segment: 'Separator',
      message: 'Invalid LLPIN separator: expected a hyphen "-" between the 3-letter prefix and 4-digit suffix (format: AAA-0000).',
      detail: 'The identifier was NOT silently modified to insert a hyphen.',
      range: [3, 3],
    });

    if (!ALL_ALPHA_RE.test(prefix)) {
      errors.push({
        code: 'LLPIN_INVALID_PREFIX',
        severity: 'error',
        segment: 'Prefix (pos 1–3)',
        message: `Invalid LLPIN prefix "${prefix}". Must contain three ASCII letters (A–Z).`,
        range: [0, 3],
      });
    }

    if (!ALL_DIGIT_RE.test(suffix)) {
      errors.push({
        code: 'LLPIN_INVALID_SUFFIX',
        severity: 'error',
        segment: 'Numeric Suffix (pos 4–7)',
        message: `Invalid LLPIN numeric suffix "${suffix}". Must contain four digits (0–9).`,
        range: [3, 7],
      });
    }

    if (ALL_ALPHA_RE.test(prefix) && ALL_DIGIT_RE.test(suffix)) {
      suggestion = `${prefix}-${suffix}`;
      notes.push({
        code: 'LLPIN_SEPARATOR_SUGGESTION',
        severity: 'info',
        segment: 'Suggestion',
        message: `Canonical format suggestion: ${suggestion}`,
        detail: 'Always confirm against the LLP Certificate of Incorporation before relying on a corrected format.',
      });
    }

    segments.push(
      {
        key: 'prefix',
        label: 'Alphabetical Prefix',
        positions: '1–3',
        rawValue: prefix,
        decodedValue: ALL_ALPHA_RE.test(prefix) ? 'Valid 3-letter series' : 'Invalid prefix',
        explanation: 'Sequential allotment block assigned alphabetically under LLP Rules, 2009. Does NOT encode state or exact year.',
        authority: 'LLP Act, 2008 / MCA',
        status: ALL_ALPHA_RE.test(prefix) ? 'valid' : 'error',
      },
      {
        key: 'separator',
        label: 'Separator',
        positions: '4',
        rawValue: '(missing)',
        decodedValue: 'Missing hyphen "-"',
        explanation: 'Official MCA LLPIN format includes an ASCII hyphen "-" between the prefix and numeric suffix.',
        authority: 'MCA LLPIN Format',
        status: 'error',
      },
      {
        key: 'suffix',
        label: 'Numeric Suffix',
        positions: '4–7',
        rawValue: suffix,
        decodedValue: ALL_DIGIT_RE.test(suffix) ? `Serial #${suffix}` : 'Invalid suffix',
        explanation: '4-digit sequential numeric identifier within the 3-letter allotment series.',
        authority: 'LLP Act, 2008 / MCA',
        status: ALL_DIGIT_RE.test(suffix) ? 'valid' : 'error',
      },
    );

    return {
      lineNumber: line.lineNumber,
      original: line.original,
      normalized: value,
      wasNormalized: line.wasNormalized,
      isDuplicate: false,
      isValid: false,
      kind: 'LLPIN',
      entityType: 'LLP',
      listingStatus: NOT_ENCODED_LLPIN,
      stateOrUt: NOT_ENCODED_LLPIN,
      incorporationYear: NOT_ENCODED_LLPIN,
      companyType: NOT_ENCODED_LLPIN,
      industryCode: NOT_ENCODED_LLPIN,
      registrationNumber: ALL_DIGIT_RE.test(suffix) ? suffix : `Invalid (${suffix})`,
      segments,
      errors,
      warnings,
      notes,
      suggestion,
    };
  }

  // Case B: Length check (canonical LLPIN with hyphen is 8 chars: AAA-0000)
  if (value.length !== LLPIN_CANONICAL_LENGTH) {
    errors.push({
      code: 'LLPIN_INVALID_LENGTH',
      severity: 'error',
      segment: 'Length',
      message: `Incorrect identifier length: expected ${LLPIN_CANONICAL_LENGTH} characters including hyphen (AAA-0000), got ${value.length}.`,
    });

    const unsupported = findUnsupportedChars(value, true);
    if (unsupported.length > 0) {
      errors.push({
        code: 'UNSUPPORTED_CHARACTERS',
        severity: 'error',
        segment: 'Format',
        message: `Unsupported characters detected: ${unsupported.map((u) => `${formatCharLabel(u.char)} at pos ${u.index + 1}`).join(', ')}.`,
      });
    }

    return {
      lineNumber: line.lineNumber,
      original: line.original,
      normalized: value,
      wasNormalized: line.wasNormalized,
      isDuplicate: false,
      isValid: false,
      kind: 'LLPIN',
      entityType: 'LLP',
      listingStatus: NOT_ENCODED_LLPIN,
      stateOrUt: NOT_ENCODED_LLPIN,
      incorporationYear: NOT_ENCODED_LLPIN,
      companyType: NOT_ENCODED_LLPIN,
      industryCode: NOT_ENCODED_LLPIN,
      registrationNumber: '—',
      segments: [
        {
          key: 'raw',
          label: 'Raw Input',
          positions: `1–${value.length}`,
          rawValue: value.length > 64 ? `${value.slice(0, 64)}…` : value,
          decodedValue: 'Cannot decode LLPIN segments',
          explanation: 'Standard Indian LLPIN follows the 8-character format AAA-0000 (3 letters, hyphen, 4 digits).',
          authority: 'MCA LLPIN Format',
          status: 'error',
        },
      ],
      errors,
      warnings,
      notes,
    };
  }

  // Case C: 8-character LLPIN candidate — validate prefix, separator, suffix independently
  const prefix = value.slice(0, 3);
  const separator = value.slice(3, 4);
  const suffix = value.slice(4, 8);

  // Check unsupported characters outside the separator slot first
  const prefixBad = findUnsupportedChars(prefix, false);
  const suffixBad = findUnsupportedChars(suffix, false);
  const allBad = [...prefixBad, ...suffixBad.map((b) => ({ ...b, index: b.index + 4 }))];
  if (allBad.length > 0) {
    errors.push({
      code: 'UNSUPPORTED_CHARACTERS',
      severity: 'error',
      segment: 'Format',
      message: `Unsupported characters detected: ${allBad.map((u) => `${formatCharLabel(u.char)} at pos ${u.index + 1}`).join(', ')}.`,
      range: [allBad[0]?.index ?? 0, (allBad[0]?.index ?? 0) + 1],
    });
  }

  // 1. Prefix (positions 1–3)
  if (!ALL_ALPHA_RE.test(prefix)) {
    errors.push({
      code: 'LLPIN_INVALID_PREFIX',
      severity: 'error',
      segment: 'Prefix (pos 1–3)',
      message: `Invalid LLPIN prefix "${prefix}". Must contain three ASCII letters (A–Z).`,
      range: [0, 3],
    });
    segments.push({
      key: 'prefix',
      label: 'Alphabetical Prefix',
      positions: '1–3',
      rawValue: prefix,
      decodedValue: 'Invalid prefix',
      explanation: 'Positions 1–3 must be three uppercase ASCII letters (A–Z).',
      authority: 'LLP Act, 2008 / MCA',
      status: 'error',
    });
  } else {
    segments.push({
      key: 'prefix',
      label: 'Alphabetical Prefix',
      positions: '1–3',
      rawValue: prefix,
      decodedValue: `Series ${prefix}`,
      explanation: 'Sequential allotment block assigned alphabetically under LLP Rules, 2009. Does not directly encode state or incorporation year.',
      authority: 'LLP Act, 2008 / MCA',
      status: 'valid',
    });
  }

  // 2. Separator (position 4)
  if (separator !== '-') {
    errors.push({
      code: 'LLPIN_INVALID_SEPARATOR',
      severity: 'error',
      segment: 'Separator (pos 4)',
      message: `Invalid LLPIN separator ${formatCharLabel(separator)} at position 4. Expected ASCII hyphen "-".`,
      detail: 'Unicode dashes (–, —), underscores, spaces, and slashes are not silently replaced.',
      range: [3, 4],
    });
    segments.push({
      key: 'separator',
      label: 'Separator',
      positions: '4',
      rawValue: separator,
      decodedValue: `Invalid (${formatCharLabel(separator)})`,
      explanation: 'Position 4 must be an ASCII hyphen "-".',
      authority: 'MCA LLPIN Format',
      status: 'error',
    });
    if (ALL_ALPHA_RE.test(prefix) && ALL_DIGIT_RE.test(suffix)) {
      suggestion = `${prefix}-${suffix}`;
    }
  } else {
    segments.push({
      key: 'separator',
      label: 'Separator',
      positions: '4',
      rawValue: separator,
      decodedValue: 'Hyphen separator',
      explanation: 'Mandatory hyphen separating the 3-letter series prefix from the 4-digit serial suffix.',
      authority: 'MCA LLPIN Format',
      status: 'valid',
    });
  }

  // 3. Suffix (positions 5–8)
  if (!ALL_DIGIT_RE.test(suffix)) {
    errors.push({
      code: 'LLPIN_INVALID_SUFFIX',
      severity: 'error',
      segment: 'Numeric Suffix (pos 5–8)',
      message: `Invalid LLPIN numeric suffix "${suffix}". Must contain four digits (0–9).`,
      range: [4, 8],
    });
    segments.push({
      key: 'suffix',
      label: 'Numeric Suffix',
      positions: '5–8',
      rawValue: suffix,
      decodedValue: 'Invalid suffix',
      explanation: 'Positions 5–8 must contain four ASCII digits (0–9).',
      authority: 'LLP Act, 2008 / MCA',
      status: 'error',
    });
  } else if (suffix === '0000') {
    warnings.push({
      code: 'LLPIN_ZERO_SUFFIX',
      severity: 'warning',
      segment: 'Numeric Suffix (pos 5–8)',
      message: 'Numeric suffix "0000" is unusual / likely a placeholder.',
      range: [4, 8],
    });
    segments.push({
      key: 'suffix',
      label: 'Numeric Suffix',
      positions: '5–8',
      rawValue: suffix,
      decodedValue: '0000 (unusual placeholder)',
      explanation: 'Syntactically valid 4 digits, though real sequential LLPIN numbers typically start above 0000.',
      authority: 'LLP Act, 2008 / MCA',
      status: 'warning',
    });
  } else {
    segments.push({
      key: 'suffix',
      label: 'Numeric Suffix',
      positions: '5–8',
      rawValue: suffix,
      decodedValue: `Serial #${suffix}`,
      explanation: '4-digit sequential numeric identifier within the 3-letter allotment series.',
      authority: 'LLP Act, 2008 / MCA',
      status: 'valid',
    });
  }

  const referenceSampleName = errors.length === 0 ? REFERENCE_SAMPLES[value] : undefined;
  if (referenceSampleName) {
    notes.push({
      code: 'REFERENCE_SAMPLE_MATCH',
      severity: 'info',
      segment: 'Public Reference',
      message: `Matches documented public reference sample: ${referenceSampleName}.`,
      detail: 'Shown solely from researched public records in RESEARCH.md — not a live MCA21 verification.',
    });
  }

  if (errors.length === 0) {
    notes.push({
      code: 'LLPIN_NON_ENCODED_NOTE',
      severity: 'info',
      segment: 'Encoding Scope',
      message: 'LLPINs do not encode listing status, state, incorporation year, industry code, or company type.',
      detail: 'Check MCA21 Master Data to verify these attributes officially.',
    });
  }

  return {
    lineNumber: line.lineNumber,
    original: line.original,
    normalized: value,
    wasNormalized: line.wasNormalized,
    isDuplicate: false,
    isValid: errors.length === 0,
    kind: 'LLPIN',
    entityType: 'LLP',
    listingStatus: NOT_ENCODED_LLPIN,
    stateOrUt: NOT_ENCODED_LLPIN,
    incorporationYear: NOT_ENCODED_LLPIN,
    companyType: NOT_ENCODED_LLPIN,
    industryCode: NOT_ENCODED_LLPIN,
    registrationNumber: ALL_DIGIT_RE.test(suffix) ? suffix : `Invalid (${suffix})`,
    segments,
    errors,
    warnings,
    notes,
    suggestion,
    referenceSampleName,
  };
}
