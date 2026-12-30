export const NOT_ENCODED_LLPIN = 'Not encoded in LLPIN' as const;

export type EntityType = 'Company' | 'LLP' | 'Foreign Company' | 'Foreign LLP' | 'Unknown';

export type IdentifierKind =
  | 'CIN'
  | 'LLPIN'
  | 'FCRN'
  | 'FLLPIN'
  | 'DIN_HINT'
  | 'PAN_HINT'
  | 'GSTIN_HINT'
  | 'UNKNOWN';

export type IssueSeverity = 'error' | 'warning' | 'info';

export type SegmentStatus = 'valid' | 'warning' | 'error' | 'info' | 'not-applicable';

export interface ValidationIssue {
  code: string;
  severity: IssueSeverity;
  segment: string;
  message: string;
  detail?: string;
  /** 0-based inclusive start and exclusive end inside the normalized string (when applicable). */
  range?: [number, number];
}

export interface DecodedSegment {
  key: string;
  label: string;
  /** 1-based human-readable character position range (e.g., "1", "2–6"). */
  positions: string;
  rawValue: string;
  decodedValue: string;
  explanation: string;
  authority?: string;
  status: SegmentStatus;
}

export interface ValidationResult {
  /** 1-based line number from the original multiline input. */
  lineNumber: number;
  /** Exact raw string from that line (excluding line ending). */
  original: string;
  /** Trimmed, ASCII-uppercased representation (never silently fixes internal characters). */
  normalized: string;
  /** True if trimming outer whitespace or uppercasing changed the raw string. */
  wasNormalized: boolean;
  /** True if this normalized identifier appeared earlier in the same batch. */
  isDuplicate: boolean;
  /** 1-based index of the first line where this normalized identifier appeared (if duplicate). */
  duplicateOfLine?: number;
  /** True only when there are zero definite structural errors. Warnings alone do not invalidate. */
  isValid: boolean;
  kind: IdentifierKind;
  entityType: EntityType;
  /** Encoded fields for UI summary tables & CSV exports. */
  listingStatus: string;
  stateOrUt: string;
  incorporationYear: string;
  companyType: string;
  industryCode: string;
  registrationNumber: string;
  /** Individual segment breakdown for expanded views and educational anatomy. */
  segments: DecodedSegment[];
  /** Definite structural errors that mark the identifier invalid. */
  errors: ValidationIssue[];
  /** Non-fatal historical, uncertain, or cross-field warnings. */
  warnings: ValidationIssue[];
  /** Informational notes (e.g. normalization, division-level match, known reference sample). */
  notes: ValidationIssue[];
  /** Optional explicit suggestion when a typo/missing separator is detected (never auto-applied). */
  suggestion?: string;
  /** Optional reference entity name if it matches a curated public sample from RESEARCH.md. */
  referenceSampleName?: string;
}

export interface BatchSummary {
  total: number;
  valid: number;
  invalid: number;
  companies: number;
  llps: number;
  warningsCount: number;
  duplicatesCount: number;
  blankLinesSkipped: number;
}

export interface BatchResult {
  items: ValidationResult[];
  summary: BatchSummary;
  checkedAtIso: string;
}

export type ResultFilter = 'all' | 'valid' | 'invalid' | 'company' | 'llp';
