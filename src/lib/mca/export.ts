import type { ResultFilter, ValidationResult } from './types';

// Spreadsheets may ignore whitespace and invisible characters before a formula.
function protectSpreadsheetCell(value: string): string {
  const unsafe = /^[\t\r\n]|^[\s\p{Cc}\p{Cf}]*[=+\-@＝＋－＠]/u.test(value);
  return unsafe ? `'${value}` : value;
}

export function sanitizeCsvCell(value: string): string {
  const escaped = protectSpreadsheetCell(value).replace(/"/g, '""');
  return `"${escaped}"`;
}

const CSV_HEADERS = [
  'Line',
  'Original Identifier',
  'Normalized Identifier',
  'Status',
  'Duplicate',
  'Entity Type',
  'Format Kind',
  'Listing Status',
  'State / UT',
  'Incorporation Year',
  'Company Type',
  'Industry Code (NIC)',
  'Registration Number',
  'Reference Sample (Not Live MCA)',
  'Errors',
  'Warnings',
] as const;

export function resultsToCsv(items: readonly ValidationResult[]): string {
  const rows: string[] = [CSV_HEADERS.map((h) => sanitizeCsvCell(h)).join(',')];

  for (const item of items) {
    const row = [
      String(item.lineNumber),
      item.original,
      item.normalized,
      item.isValid ? 'Valid' : 'Invalid',
      item.isDuplicate ? `Yes (line ${item.duplicateOfLine})` : 'No',
      item.entityType,
      item.kind,
      item.listingStatus,
      item.stateOrUt,
      item.incorporationYear,
      item.companyType,
      item.industryCode,
      item.registrationNumber,
      item.referenceSampleName ?? '',
      item.errors.map((e) => e.message).join(' | '),
      item.warnings.map((w) => w.message).join(' | '),
    ];
    rows.push(row.map((cell) => sanitizeCsvCell(cell)).join(','));
  }

  return rows.join('\r\n');
}

export function resultsToTsv(items: readonly ValidationResult[]): string {
  const header = [
    'Original',
    'Normalized',
    'Status',
    'Entity Type',
    'Listing Status',
    'State / UT',
    'Year',
    'Company Type',
    'Industry Code',
    'Reg. No.',
    'Errors',
  ].join('\t');

  const lines = items.map((item) =>
    [
      item.original,
      item.normalized,
      item.isValid ? 'Valid' : 'Invalid',
      item.entityType,
      item.listingStatus,
      item.stateOrUt,
      item.incorporationYear,
      item.companyType,
      item.industryCode,
      item.registrationNumber,
      item.errors.map((e) => e.message).join('; '),
    ]
      .map((c) => protectSpreadsheetCell(c.replace(/[\t\r\n]+/g, ' ')))
      .join('\t'),
  );

  return [header, ...lines].join('\n');
}

export function filterResults(
  items: readonly ValidationResult[],
  filter: ResultFilter,
  query: string,
): ValidationResult[] {
  const q = query.trim().toLowerCase();

  return items.filter((item) => {
    if (filter === 'valid' && !item.isValid) return false;
    if (filter === 'invalid' && item.isValid) return false;
    if (filter === 'company' && item.entityType !== 'Company' && item.entityType !== 'Foreign Company') {
      return false;
    }
    if (filter === 'llp' && item.entityType !== 'LLP' && item.entityType !== 'Foreign LLP') {
      return false;
    }

    if (q.length === 0) return true;

    return (
      item.original.toLowerCase().includes(q) ||
      item.normalized.toLowerCase().includes(q) ||
      item.stateOrUt.toLowerCase().includes(q) ||
      item.companyType.toLowerCase().includes(q) ||
      item.industryCode.toLowerCase().includes(q) ||
      (item.referenceSampleName?.toLowerCase().includes(q) ?? false) ||
      item.errors.some((e) => e.message.toLowerCase().includes(q))
    );
  });
}

export function triggerCsvDownload(csvContent: string, filename: string): void {
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
