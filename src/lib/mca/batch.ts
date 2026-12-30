import { classifyIdentifier, findUnsupportedChars, formatCharLabel } from './classify';
import { parseInputLines } from './normalize';
import type { ParsedInputLine } from './normalize';
import type { BatchResult, BatchSummary, ValidationIssue, ValidationResult } from './types';
import { validateCin } from './validators/cin';
import { validateLlpin } from './validators/llpin';

function buildExceptionalResult(
  line: ParsedInputLine,
  kind: 'FCRN' | 'FLLPIN' | 'DIN_HINT' | 'PAN_HINT' | 'GSTIN_HINT' | 'UNKNOWN',
): ValidationResult {
  const value = line.normalized;
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const notes: ValidationIssue[] = [];

  if (line.wasNormalized) {
    notes.push({
      code: 'NORMALIZED_INPUT',
      severity: 'info',
      segment: 'Input',
      message: 'Outer whitespace trimmed and/or lowercase letters converted to uppercase.',
    });
  }

  if (kind === 'FCRN') {
    warnings.push({
      code: 'FCRN_FORMAT_DETECTED',
      severity: 'warning',
      segment: 'Identifier Type',
      message: 'Exceptional format detected: Foreign Company Registration Number (FCRN), not a standard 21-char CIN.',
      detail: 'Foreign companies registering a place of business in India via Form FC-1 receive an F-prefixed 6-character registration number.',
    });
    return {
      lineNumber: line.lineNumber,
      original: line.original,
      normalized: value,
      wasNormalized: line.wasNormalized,
      isDuplicate: false,
      isValid: false,
      kind: 'FCRN',
      entityType: 'Foreign Company',
      listingStatus: 'Not encoded in FCRN',
      stateOrUt: 'Not encoded in FCRN',
      incorporationYear: 'Not encoded in FCRN',
      companyType: 'Foreign Company (FCRN)',
      industryCode: 'Not encoded in FCRN',
      registrationNumber: value.slice(1),
      segments: [
        {
          key: 'prefix',
          label: 'Prefix',
          positions: '1',
          rawValue: 'F',
          decodedValue: 'Foreign Company indicator',
          explanation: 'Indicates a foreign company registered under Section 380 of the Companies Act, 2013.',
          authority: 'MCA Form FC-1',
          status: 'info',
        },
        {
          key: 'serial',
          label: 'Serial Number',
          positions: '2–6',
          rawValue: value.slice(1),
          decodedValue: `Serial #${value.slice(1)}`,
          explanation: '5-digit sequential registration number allotted by MCA.',
          authority: 'MCA Form FC-1',
          status: 'info',
        },
      ],
      errors: [
        {
          code: 'NOT_CIN_OR_LLPIN',
          severity: 'error',
          segment: 'Format',
          message: 'Matches FCRN (Foreign Company Registration Number), not a domestic CIN (21 chars) or LLPIN (AAA-0000).',
          detail: 'Verify foreign company status directly on MCA21 Master Data.',
        },
      ],
      warnings,
      notes,
    };
  }

  if (kind === 'FLLPIN') {
    warnings.push({
      code: 'FLLPIN_FORMAT_DETECTED',
      severity: 'warning',
      segment: 'Identifier Type',
      message: 'Possible Foreign LLP Identification Number (FLLPIN) format — public specification is limited.',
      detail: 'Foreign LLPs file Form 27 under Rule 34 of the LLP Rules, 2009. Confirm directly on MCA21.',
    });
    return {
      lineNumber: line.lineNumber,
      original: line.original,
      normalized: value,
      wasNormalized: line.wasNormalized,
      isDuplicate: false,
      isValid: false,
      kind: 'FLLPIN',
      entityType: 'Foreign LLP',
      listingStatus: 'Not encoded in FLLPIN',
      stateOrUt: 'Not encoded in FLLPIN',
      incorporationYear: 'Not encoded in FLLPIN',
      companyType: 'Foreign LLP (possible)',
      industryCode: 'Not encoded in FLLPIN',
      registrationNumber: value.slice(1),
      segments: [
        {
          key: 'raw',
          label: 'Possible FLLPIN',
          positions: `1–${value.length}`,
          rawValue: value,
          decodedValue: 'Unconfirmed foreign LLP format',
          explanation: 'Starts with F followed by digits. This checker validates standard domestic CIN and LLPIN formats only.',
          authority: 'LLP Rules, 2009 (Rule 34)',
          status: 'warning',
        },
      ],
      errors: [
        {
          code: 'NOT_CIN_OR_LLPIN',
          severity: 'error',
          segment: 'Format',
          message: 'Not a standard domestic CIN (21 chars) or LLPIN (AAA-0000).',
        },
      ],
      warnings,
      notes,
    };
  }

  if (kind === 'DIN_HINT') {
    errors.push({
      code: 'CROSS_ID_DIN',
      severity: 'error',
      segment: 'Identifier Type',
      message: 'Looks like an 8-digit Director Identification Number (DIN), not a CIN or LLPIN.',
      detail: 'CINs are 21 alphanumeric characters; LLPINs follow AAA-0000.',
    });
  } else if (kind === 'PAN_HINT') {
    errors.push({
      code: 'CROSS_ID_PAN',
      severity: 'error',
      segment: 'Identifier Type',
      message: 'Looks like a 10-character Income Tax PAN, not a CIN or LLPIN.',
      detail: 'CINs are 21 alphanumeric characters; LLPINs follow AAA-0000.',
    });
  } else if (kind === 'GSTIN_HINT') {
    errors.push({
      code: 'CROSS_ID_GSTIN',
      severity: 'error',
      segment: 'Identifier Type',
      message: 'Looks like a 15-character GSTIN, not a CIN or LLPIN.',
      detail: 'CINs are 21 alphanumeric characters; LLPINs follow AAA-0000.',
    });
  } else {
    const unsupported = findUnsupportedChars(value, true);
    if (unsupported.length > 0) {
      errors.push({
        code: 'UNSUPPORTED_CHARACTERS',
        severity: 'error',
        segment: 'Format',
        message: `Unsupported characters detected: ${unsupported.slice(0, 5).map((u) => `${formatCharLabel(u.char)} at pos ${u.index + 1}`).join(', ')}.`,
      });
    }
    errors.push({
      code: 'UNKNOWN_IDENTIFIER_LENGTH',
      severity: 'error',
      segment: 'Length',
      message: `Incorrect identifier length (${value.length} chars). Expected 21 characters for a CIN or 8 characters (AAA-0000) for an LLPIN.`,
    });
  }

  return {
    lineNumber: line.lineNumber,
    original: line.original,
    normalized: value,
    wasNormalized: line.wasNormalized,
    isDuplicate: false,
    isValid: false,
    kind,
    entityType: 'Unknown',
    listingStatus: '—',
    stateOrUt: '—',
    incorporationYear: '—',
    companyType: '—',
    industryCode: '—',
    registrationNumber: '—',
    segments: [
      {
        key: 'raw',
        label: 'Unrecognized Input',
        positions: `1–${value.length}`,
        rawValue: value.length > 64 ? `${value.slice(0, 64)}…` : value,
        decodedValue:
          kind === 'DIN_HINT'
            ? 'Possible DIN (8 digits)'
            : kind === 'PAN_HINT'
              ? 'Possible PAN (10 chars)'
              : kind === 'GSTIN_HINT'
                ? 'Possible GSTIN (15 chars)'
                : 'Not a recognized CIN or LLPIN shape',
        explanation: 'Enter a 21-character Indian CIN or an 8-character LLPIN (format: AAA-0000).',
        status: 'error',
      },
    ],
    errors,
    warnings,
    notes,
  };
}

/**
 * Validates a single raw identifier string deterministically.
 */
export function validateIdentifier(
  rawIdentifier: string,
  lineNumber = 1,
  currentYear: number = new Date().getFullYear(),
): ValidationResult {
  const parsed = parseInputLines(rawIdentifier);
  const firstLine = parsed.lines[0];

  if (!firstLine) {
    return {
      lineNumber,
      original: rawIdentifier,
      normalized: '',
      wasNormalized: false,
      isDuplicate: false,
      isValid: false,
      kind: 'UNKNOWN',
      entityType: 'Unknown',
      listingStatus: '—',
      stateOrUt: '—',
      incorporationYear: '—',
      companyType: '—',
      industryCode: '—',
      registrationNumber: '—',
      segments: [],
      errors: [
        {
          code: 'EMPTY_INPUT',
          severity: 'error',
          segment: 'Input',
          message: 'Identifier cannot be empty or whitespace only.',
        },
      ],
      warnings: [],
      notes: [],
    };
  }

  const line: ParsedInputLine = { ...firstLine, lineNumber };
  const kind = classifyIdentifier(line.normalized);

  if (kind === 'CIN') {
    return validateCin(line, currentYear);
  }
  if (kind === 'LLPIN') {
    return validateLlpin(line);
  }
  return buildExceptionalResult(line, kind);
}

/**
 * Validates a multiline batch of mixed CINs and LLPINs.
 * Preserves exact original input order, skips blank lines, and flags duplicate normalized identifiers.
 */
export function validateBatch(
  rawInput: string,
  currentYear: number = new Date().getFullYear(),
): BatchResult {
  const { lines, blankLinesSkipped } = parseInputLines(rawInput);
  const firstSeenLine = new Map<string, number>();
  const items: ValidationResult[] = [];

  let valid = 0;
  let invalid = 0;
  let companies = 0;
  let llps = 0;
  let warningsCount = 0;
  let duplicatesCount = 0;

  for (const line of lines) {
    const kind = classifyIdentifier(line.normalized);
    const result =
      kind === 'CIN'
        ? validateCin(line, currentYear)
        : kind === 'LLPIN'
          ? validateLlpin(line)
          : buildExceptionalResult(line, kind);

    const earlierLine = firstSeenLine.get(result.normalized);
    if (earlierLine !== undefined) {
      result.isDuplicate = true;
      result.duplicateOfLine = earlierLine;
      result.warnings.push({
        code: 'DUPLICATE_IDENTIFIER',
        severity: 'warning',
        segment: 'Batch',
        message: `Duplicate identifier (first appeared on line ${earlierLine}).`,
      });
      duplicatesCount += 1;
    } else {
      firstSeenLine.set(result.normalized, line.lineNumber);
    }

    if (result.isValid) {
      valid += 1;
    } else {
      invalid += 1;
    }

    if (result.entityType === 'Company' || result.entityType === 'Foreign Company') {
      companies += 1;
    } else if (result.entityType === 'LLP' || result.entityType === 'Foreign LLP') {
      llps += 1;
    }

    if (result.warnings.length > 0) {
      warningsCount += 1;
    }

    items.push(result);
  }

  const summary: BatchSummary = {
    total: items.length,
    valid,
    invalid,
    companies,
    llps,
    warningsCount,
    duplicatesCount,
    blankLinesSkipped,
  };

  return {
    items,
    summary,
    checkedAtIso: new Date().toISOString(),
  };
}
