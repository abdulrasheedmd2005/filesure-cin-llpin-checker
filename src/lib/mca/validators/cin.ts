import { lookupCompanyType } from '../data/companyTypes';
import { lookupNicCode } from '../data/nicCodes';
import { REFERENCE_SAMPLES } from '../data/samples';
import { lookupStateCode } from '../data/states';
import { CIN_LENGTH, findUnsupportedChars, formatCharLabel } from '../classify';
import type { ParsedInputLine } from '../normalize';
import type { DecodedSegment, ValidationIssue, ValidationResult } from '../types';

const EARLIEST_PLAUSIBLE_YEAR = 1850; // Indian Joint Stock Companies Act, 1850
const ALL_ALPHA_RE = /^[A-Z]+$/;
const ALL_DIGIT_RE = /^[0-9]+$/;

function buildOcrSuggestion(normalized: string): string | undefined {
  if (normalized.length !== CIN_LENGTH) return undefined;
  const chars = normalized.split('');
  let changed = false;

  const digitSlots = [
    1, 2, 3, 4, 5, // industry code
    8, 9, 10, 11, // incorporation year
    15, 16, 17, 18, 19, 20, // registration number
  ];
  const alphaSlots = [0, 6, 7, 12, 13, 14];

  for (const idx of digitSlots) {
    const ch = chars[idx];
    if (ch === 'O') {
      chars[idx] = '0';
      changed = true;
    } else if (ch === 'I' || ch === 'L') {
      chars[idx] = '1';
      changed = true;
    } else if (ch === 'S') {
      chars[idx] = '5';
      changed = true;
    }
  }

  for (const idx of alphaSlots) {
    const ch = chars[idx];
    if (ch === '0') {
      chars[idx] = 'O';
      changed = true;
    } else if (ch === '1') {
      chars[idx] = 'I';
      changed = true;
    }
  }

  if (!changed) return undefined;
  return chars.join('');
}

/**
 * Modular, independent segment-by-segment validator for Indian 21-character CINs.
 * Never relies on a single monolithic regular expression and returns all applicable errors/warnings.
 */
export function validateCin(
  line: ParsedInputLine,
  currentYear: number = new Date().getFullYear(),
): ValidationResult {
  const value = line.normalized;
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const notes: ValidationIssue[] = [];
  const segments: DecodedSegment[] = [];

  if (line.wasNormalized) {
    notes.push({
      code: 'NORMALIZED_INPUT',
      severity: 'info',
      segment: 'Input',
      message: 'Outer whitespace trimmed and/or lowercase letters converted to uppercase.',
      detail: `Original: "${line.original}" → Normalized: "${value}"`,
    });
  }

  // 1. Check unsupported characters (spaces, hyphens, punctuation, non-ASCII)
  const unsupported = findUnsupportedChars(value, false);
  if (unsupported.length > 0) {
    const preview = unsupported
      .slice(0, 5)
      .map((u) => `${formatCharLabel(u.char)} at pos ${u.index + 1}`)
      .join(', ');
    const more = unsupported.length > 5 ? ` (+${unsupported.length - 5} more)` : '';
    errors.push({
      code: 'UNSUPPORTED_CHARACTERS',
      severity: 'error',
      segment: 'Format',
      message: `Unsupported characters detected: ${preview}${more}.`,
      detail: 'CINs contain only ASCII letters (A–Z) and digits (0–9) with no spaces, hyphens, or symbols.',
      range: [unsupported[0]?.index ?? 0, (unsupported[0]?.index ?? 0) + 1],
    });
  }

  // 2. Check exact length
  if (value.length !== CIN_LENGTH) {
    errors.push({
      code: 'CIN_INVALID_LENGTH',
      severity: 'error',
      segment: 'Length',
      message: `Incorrect identifier length: expected ${CIN_LENGTH} characters for a CIN, got ${value.length}.`,
      detail: value.length > CIN_LENGTH
        ? 'Check for extra digits, pasted suffixes, or trailing text.'
        : 'Ensure all 6 segments (listing, 5-digit NIC, 2-letter state, 4-digit year, 3-letter type, 6-digit serial) are present.',
    });

    // If length is close to 21 (e.g. 20 or 22), still avoid mis-slicing bogus positions into misleading fields.
    return {
      lineNumber: line.lineNumber,
      original: line.original,
      normalized: value,
      wasNormalized: line.wasNormalized,
      isDuplicate: false,
      isValid: false,
      kind: 'CIN',
      entityType: 'Company',
      listingStatus: '—',
      stateOrUt: '—',
      incorporationYear: '—',
      companyType: '—',
      industryCode: '—',
      registrationNumber: '—',
      segments: [
        {
          key: 'raw',
          label: 'Raw Input',
          positions: `1–${value.length}`,
          rawValue: value.length > 64 ? `${value.slice(0, 64)}…` : value,
          decodedValue: `Cannot decode segments (length ${value.length} ≠ 21)`,
          explanation: 'A standard Indian Corporate Identity Number must be exactly 21 characters long.',
          status: 'error',
        },
      ],
      errors,
      warnings,
      notes,
    };
  }

  // Extract all 6 canonical segments independently
  const listingChar = value.slice(0, 1);
  const industryRaw = value.slice(1, 6);
  const stateRaw = value.slice(6, 8);
  const yearRaw = value.slice(8, 12);
  const typeRaw = value.slice(12, 15);
  const regRaw = value.slice(15, 21);

  // --- Segment 1: Listing Status (pos 1) ---
  let listingStatus = listingChar;
  if (listingChar === 'L') {
    listingStatus = 'Listed';
    segments.push({
      key: 'listing',
      label: 'Listing Status',
      positions: '1',
      rawValue: listingChar,
      decodedValue: 'Listed',
      explanation: 'Company securities are indicated as listed on a recognized Indian stock exchange.',
      authority: 'MCA CIN Format',
      status: 'valid',
    });
  } else if (listingChar === 'U') {
    listingStatus = 'Unlisted';
    segments.push({
      key: 'listing',
      label: 'Listing Status',
      positions: '1',
      rawValue: listingChar,
      decodedValue: 'Unlisted',
      explanation: 'Company is indicated as not listed on a recognized Indian stock exchange.',
      authority: 'MCA CIN Format',
      status: 'valid',
    });
  } else {
    listingStatus = `Invalid (${listingChar})`;
    errors.push({
      code: 'CIN_INVALID_LISTING',
      severity: 'error',
      segment: 'Listing Status (pos 1)',
      message: `Invalid listing indicator "${listingChar}". Expected "L" (Listed) or "U" (Unlisted).`,
      range: [0, 1],
    });
    segments.push({
      key: 'listing',
      label: 'Listing Status',
      positions: '1',
      rawValue: listingChar,
      decodedValue: 'Invalid indicator',
      explanation: 'Position 1 must be L (Listed) or U (Unlisted).',
      authority: 'MCA CIN Format',
      status: 'error',
    });
  }

  // --- Segment 4 (parsed early so NIC & state cross-checks can use incorporation year) ---
  let parsedYear: number | undefined;
  let incorporationYear = yearRaw;
  let yearStatus: DecodedSegment['status'] = 'valid';
  let yearExplanation = '';

  if (!ALL_DIGIT_RE.test(yearRaw)) {
    yearStatus = 'error';
    incorporationYear = `Invalid (${yearRaw})`;
    yearExplanation = 'Positions 9–12 must contain a 4-digit numeric year.';
    errors.push({
      code: 'CIN_INVALID_YEAR',
      severity: 'error',
      segment: 'Incorporation Year (pos 9–12)',
      message: `Invalid incorporation year "${yearRaw}". Must contain four digits (YYYY).`,
      range: [8, 12],
    });
  } else {
    const yearNum = Number.parseInt(yearRaw, 10);
    if (yearNum > currentYear) {
      yearStatus = 'error';
      incorporationYear = yearRaw;
      yearExplanation = `Year ${yearNum} is in the future (current year: ${currentYear}).`;
      errors.push({
        code: 'CIN_FUTURE_YEAR',
        severity: 'error',
        segment: 'Incorporation Year (pos 9–12)',
        message: `Incorporation year cannot be in the future (${yearNum} > ${currentYear}).`,
        range: [8, 12],
      });
    } else if (yearNum < EARLIEST_PLAUSIBLE_YEAR) {
      yearStatus = 'error';
      incorporationYear = yearRaw;
      yearExplanation = `Year ${yearNum} precedes India’s first Joint Stock Companies Act (${EARLIEST_PLAUSIBLE_YEAR}).`;
      errors.push({
        code: 'CIN_YEAR_OUT_OF_RANGE',
        severity: 'error',
        segment: 'Incorporation Year (pos 9–12)',
        message: `Invalid incorporation year "${yearRaw}". Expected between ${EARLIEST_PLAUSIBLE_YEAR} and ${currentYear}.`,
        range: [8, 12],
      });
    } else {
      parsedYear = yearNum;
      incorporationYear = yearRaw;
      if (yearNum < 1900) {
        yearStatus = 'warning';
        yearExplanation = `Historical 19th-century incorporation (${yearNum}). Verify on MCA21 (early pre-1900 CINs exist, e.g., 1863).`;
        warnings.push({
          code: 'CIN_PRE_1900_YEAR',
          severity: 'warning',
          segment: 'Incorporation Year (pos 9–12)',
          message: `Unusually early incorporation year (${yearNum}). Rare but historically possible.`,
          range: [8, 12],
        });
      } else {
        yearExplanation = `Calendar year of incorporation encoded in the CIN (${yearNum}).`;
      }
    }
  }

  // --- Segment 2: 5-digit Industry Classification (NIC) Code (pos 2–6) ---
  let industryCode = industryRaw;
  if (!ALL_DIGIT_RE.test(industryRaw)) {
    industryCode = `Invalid (${industryRaw})`;
    errors.push({
      code: 'CIN_INVALID_INDUSTRY',
      severity: 'error',
      segment: 'Industry Code (pos 2–6)',
      message: `Industry code must contain five digits, got "${industryRaw}".`,
      range: [1, 6],
    });
    segments.push({
      key: 'industry',
      label: 'Industry Code (NIC)',
      positions: '2–6',
      rawValue: industryRaw,
      decodedValue: 'Must contain 5 digits',
      explanation: 'Positions 2–6 encode the 5-digit MoSPI NIC code (NIC-2004 on legacy CINs or NIC-2008 on SPICe+ CINs).',
      authority: 'MoSPI NIC',
      status: 'error',
    });
  } else {
    const nic = lookupNicCode(industryRaw, parsedYear);
    industryCode = `${industryRaw} — ${nic.label}`;
    const isUnmapped = nic.matchLevel === 'unmapped';

    if (isUnmapped) {
      warnings.push({
        code: 'CIN_UNMAPPED_NIC',
        severity: 'warning',
        segment: 'Industry Code (pos 2–6)',
        message: `Industry code "${industryRaw}" is not in the bundled NIC dictionary (not rejected).`,
        detail: 'Format is valid (5 digits). Verify exact activity against MoSPI NIC-2004 / NIC-2008 or MCA21.',
        range: [1, 6],
      });
    } else if (nic.hasEraAmbiguity) {
      notes.push({
        code: 'CIN_NIC_ERA_NOTE',
        severity: 'info',
        segment: 'Industry Code (pos 2–6)',
        message: `NIC-2004 vs NIC-2008 nuance for division ${nic.division}.`,
        detail: nic.explanation,
        range: [1, 6],
      });
    }

    segments.push({
      key: 'industry',
      label: 'Industry Code (NIC)',
      positions: '2–6',
      rawValue: industryRaw,
      decodedValue: nic.label,
      explanation: nic.explanation,
      authority: nic.authority,
      status: isUnmapped ? 'warning' : nic.matchLevel === 'exact-subclass' ? 'valid' : 'info',
    });
  }

  // --- Segment 3: 2-letter State / UT Code (pos 7–8) ---
  let stateOrUt = stateRaw;
  if (!ALL_ALPHA_RE.test(stateRaw)) {
    stateOrUt = `Invalid (${stateRaw})`;
    errors.push({
      code: 'CIN_INVALID_STATE_FORMAT',
      severity: 'error',
      segment: 'State Code (pos 7–8)',
      message: `State code must contain two letters, got "${stateRaw}".`,
      range: [6, 8],
    });
    segments.push({
      key: 'state',
      label: 'State / UT Code',
      positions: '7–8',
      rawValue: stateRaw,
      decodedValue: 'Must contain 2 letters',
      explanation: 'Positions 7–8 encode the 2-letter MCA state or union territory jurisdiction code.',
      authority: 'MCA RoC Jurisdiction',
      status: 'error',
    });
  } else {
    const stateLookup = lookupStateCode(stateRaw);
    if (stateLookup.entry) {
      const entry = stateLookup.entry;
      stateOrUt = `${entry.name} (${entry.code})`;

      if (entry.status === 'legacy') {
        warnings.push({
          code: 'CIN_LEGACY_STATE_CODE',
          severity: 'warning',
          segment: 'State Code (pos 7–8)',
          message: `Historical state code "${entry.code}" (${entry.name}); modern filings use "${entry.replacedBy}".`,
          detail: entry.note,
          range: [6, 8],
        });
      }

      if (entry.formedYear !== undefined && parsedYear !== undefined && parsedYear < entry.formedYear) {
        warnings.push({
          code: 'CIN_STATE_YEAR_MISMATCH',
          severity: 'warning',
          segment: 'State Code (pos 7–8)',
          message: `State/UT code "${entry.code}" (${entry.name}) is paired with incorporation year ${parsedYear}, before ${entry.formedYear}.`,
          detail: 'This can happen only if a legacy entity shifted registered office / jurisdiction or carries a reassigned code. Verify on MCA21.',
          range: [6, 12],
        });
      }

      segments.push({
        key: 'state',
        label: 'State / UT Code',
        positions: '7–8',
        rawValue: stateRaw,
        decodedValue: entry.name,
        explanation: `${entry.roc}.${entry.note ? ` ${entry.note}` : ''}`,
        authority: entry.status === 'legacy' ? 'MCA (Historical Code)' : 'MCA RoC Jurisdiction',
        status: entry.status === 'legacy' ? 'warning' : 'valid',
      });
    } else if (stateLookup.confused) {
      const confused = stateLookup.confused;
      stateOrUt = `Unknown (${stateRaw} — likely GST code)`;
      errors.push({
        code: 'CIN_CONFUSED_GST_STATE_CODE',
        severity: 'error',
        segment: 'State Code (pos 7–8)',
        message: `Unknown state code "${confused.code}". Expected MCA CIN code "${confused.actualMcaCode}" for ${confused.confusedWith}.`,
        detail: confused.explanation,
        range: [6, 8],
      });
      segments.push({
        key: 'state',
        label: 'State / UT Code',
        positions: '7–8',
        rawValue: stateRaw,
        decodedValue: `Not a standard CIN code (GST/alt code for ${confused.confusedWith})`,
        explanation: confused.explanation,
        authority: 'MCA vs GST Code Check',
        status: 'error',
      });
    } else {
      stateOrUt = `Unknown (${stateRaw})`;
      errors.push({
        code: 'CIN_UNKNOWN_STATE',
        severity: 'error',
        segment: 'State Code (pos 7–8)',
        message: `Unknown state code "${stateRaw}". Not recognized in verified MCA state/UT mappings.`,
        detail: 'Check against the official MCA RoC jurisdiction list in RESEARCH.md or verify directly on MCA21.',
        range: [6, 8],
      });
      segments.push({
        key: 'state',
        label: 'State / UT Code',
        positions: '7–8',
        rawValue: stateRaw,
        decodedValue: 'Unknown state code',
        explanation: 'Not matched to any current or documented historical MCA state/UT code.',
        authority: 'MCA RoC Jurisdiction',
        status: 'error',
      });
    }
  }

  // Push Segment 4 in canonical positional order
  segments.push({
    key: 'year',
    label: 'Incorporation Year',
    positions: '9–12',
    rawValue: yearRaw,
    decodedValue: yearStatus === 'error' ? 'Invalid year' : yearRaw,
    explanation: yearExplanation,
    authority: 'MCA CIN Format',
    status: yearStatus,
  });

  // --- Segment 5: 3-letter Company Ownership / Type Code (pos 13–15) ---
  let companyType = typeRaw;
  if (!ALL_ALPHA_RE.test(typeRaw)) {
    companyType = `Invalid (${typeRaw})`;
    errors.push({
      code: 'CIN_INVALID_COMPANY_TYPE_FORMAT',
      severity: 'error',
      segment: 'Company Type (pos 13–15)',
      message: `Company type code must contain three letters, got "${typeRaw}".`,
      range: [12, 15],
    });
    segments.push({
      key: 'companyType',
      label: 'Company Type',
      positions: '13–15',
      rawValue: typeRaw,
      decodedValue: 'Must contain 3 letters',
      explanation: 'Positions 13–15 encode the 3-letter MCA company classification / ownership code (e.g., PTC, PLC, OPC, NPL, GOI).',
      authority: 'MCA CIN Format',
      status: 'error',
    });
  } else {
    const typeInfo = lookupCompanyType(typeRaw);
    if (!typeInfo) {
      companyType = `Unrecognized (${typeRaw})`;
      errors.push({
        code: 'CIN_UNRECOGNIZED_COMPANY_TYPE',
        severity: 'error',
        segment: 'Company Type (pos 13–15)',
        message: `Unrecognized company type code "${typeRaw}".`,
        detail: 'Common verified codes: PTC, PLC, OPC, NPL, GOI, SGC, FTC, ULL, ULT, GAP, GAT.',
        range: [12, 15],
      });
      segments.push({
        key: 'companyType',
        label: 'Company Type',
        positions: '13–15',
        rawValue: typeRaw,
        decodedValue: 'Unrecognized code',
        explanation: 'Not matched to any documented MCA 3-letter classification code. Confirm directly on MCA21.',
        authority: 'MCA CIN Format',
        status: 'error',
      });
    } else {
      companyType = `${typeInfo.shortLabel} (${typeInfo.code})`;
      let typeStatus: DecodedSegment['status'] = 'valid';

      if (typeInfo.confidence === 'uncertain') {
        typeStatus = 'warning';
        warnings.push({
          code: 'CIN_UNCERTAIN_COMPANY_TYPE',
          severity: 'warning',
          segment: 'Company Type (pos 13–15)',
          message: `Company type code "${typeInfo.code}" has uncertain primary-source confirmation (not rejected).`,
          detail: typeInfo.note ?? typeInfo.description,
          range: [12, 15],
        });
      } else if (typeInfo.confidence === 'secondary') {
        notes.push({
          code: 'CIN_SECONDARY_COMPANY_TYPE',
          severity: 'info',
          segment: 'Company Type (pos 13–15)',
          message: `"${typeInfo.code}" (${typeInfo.label}) is a rare/secondary documented MCA classification.`,
          detail: typeInfo.description,
          range: [12, 15],
        });
      }

      // Cross-field check: OPC introduced effective 1 April 2014 under Companies Act, 2013
      if (typeInfo.introducedYear !== undefined && parsedYear !== undefined && parsedYear < typeInfo.introducedYear) {
        typeStatus = 'warning';
        warnings.push({
          code: 'CIN_TYPE_BEFORE_INTRODUCTION',
          severity: 'warning',
          segment: 'Company Type (pos 13–15)',
          message: `"${typeInfo.code}" (${typeInfo.shortLabel}) was introduced in ${typeInfo.introducedYear}, but incorporation year is ${parsedYear}.`,
          detail: 'Verify on MCA21 — an earlier private company converted to OPC would typically require scrutiny.',
          range: [8, 15],
        });
      }

      // Cross-field check: Listed indicator paired with Private / OPC / Unlimited Private
      if (listingChar === 'L' && typeInfo.cannotBeListed) {
        typeStatus = 'warning';
        warnings.push({
          code: 'CIN_LISTING_TYPE_CONFLICT',
          severity: 'warning',
          segment: 'Listing Status + Company Type',
          message: `Listed indicator "L" conflicts with "${typeInfo.code}" (${typeInfo.label}).`,
          detail: 'Private companies and OPCs cannot list equity shares on recognized Indian stock exchanges under Section 2(68) of the Companies Act, 2013.',
          range: [0, 15],
        });
      }

      segments.push({
        key: 'companyType',
        label: 'Company Type',
        positions: '13–15',
        rawValue: typeRaw,
        decodedValue: typeInfo.label,
        explanation: `${typeInfo.description}${typeInfo.note ? ` ${typeInfo.note}` : ''}`,
        authority:
          typeInfo.confidence === 'primary'
            ? 'Companies Act / MCA (Primary)'
            : typeInfo.confidence === 'secondary'
              ? 'MCA (Secondary Reference)'
              : 'Uncertain — Verify on MCA21',
        status: typeStatus,
      });
    }
  }

  // --- Segment 6: 6-digit Registration Number (pos 16–21) ---
  let registrationNumber = regRaw;
  if (!ALL_DIGIT_RE.test(regRaw)) {
    registrationNumber = `Invalid (${regRaw})`;
    errors.push({
      code: 'CIN_INVALID_REGISTRATION_NO',
      severity: 'error',
      segment: 'Registration Number (pos 16–21)',
      message: `Registration number must contain six digits, got "${regRaw}".`,
      range: [15, 21],
    });
    segments.push({
      key: 'registration',
      label: 'Registration Number',
      positions: '16–21',
      rawValue: regRaw,
      decodedValue: 'Must contain 6 digits',
      explanation: 'Positions 16–21 hold the unique zero-padded 6-digit sequential number allotted by the RoC.',
      authority: 'MCA RoC Serial',
      status: 'error',
    });
  } else if (regRaw === '000000') {
    warnings.push({
      code: 'CIN_ZERO_REGISTRATION_NO',
      severity: 'warning',
      segment: 'Registration Number (pos 16–21)',
      message: 'Registration number "000000" is unusual / likely a placeholder.',
      detail: 'Real sequential RoC serial numbers start from 000001 (e.g., 000002 for Bombay Burmah, 1863).',
      range: [15, 21],
    });
    segments.push({
      key: 'registration',
      label: 'Registration Number',
      positions: '16–21',
      rawValue: regRaw,
      decodedValue: '000000 (unusual placeholder)',
      explanation: 'Syntactically valid 6 digits, though real RoC serial numbers normally start from 000001.',
      authority: 'MCA RoC Serial',
      status: 'warning',
    });
  } else {
    segments.push({
      key: 'registration',
      label: 'Registration Number',
      positions: '16–21',
      rawValue: regRaw,
      decodedValue: `Serial #${regRaw}`,
      explanation: `Unique zero-padded 6-digit sequential registration number allotted by the RoC (leading zeros are significant).`,
      authority: 'MCA RoC Serial',
      status: 'valid',
    });
  }

  // Known public reference sample note (never presented as live MCA verification)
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

  // Explicit OCR/typo suggestion without ever silently mutating the input
  const suggestion = errors.length > 0 ? buildOcrSuggestion(value) : undefined;
  if (suggestion) {
    notes.push({
      code: 'OCR_SUGGESTION',
      severity: 'info',
      segment: 'Suggestion',
      message: `Possible OCR/typing substitution detected. Suggested candidate: ${suggestion}`,
      detail: 'This tool never silently modifies internal characters — verify the original document before replacing.',
    });
  }

  return {
    lineNumber: line.lineNumber,
    original: line.original,
    normalized: value,
    wasNormalized: line.wasNormalized,
    isDuplicate: false,
    isValid: errors.length === 0,
    kind: 'CIN',
    entityType: 'Company',
    listingStatus,
    stateOrUt,
    incorporationYear,
    companyType,
    industryCode,
    registrationNumber,
    segments,
    errors,
    warnings,
    notes,
    suggestion,
    referenceSampleName,
  };
}
