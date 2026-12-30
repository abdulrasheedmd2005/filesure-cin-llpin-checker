import { describe, expect, it } from 'vitest';
import {
  countNonBlankLines,
  filterResults,
  NOT_ENCODED_LLPIN,
  resultsToCsv,
  resultsToTsv,
  sanitizeCsvCell,
  validateBatch,
  validateIdentifier,
} from './index';

const REF_YEAR = 2026;

describe('CIN positive cases & verified fixtures', () => {
  it('decodes Reliance Industries CIN accurately with legacy NIC-2004 context', () => {
    const res = validateIdentifier('L17110MH1973PLC019786', 1, REF_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.kind).toBe('CIN');
    expect(res.entityType).toBe('Company');
    expect(res.listingStatus).toBe('Listed');
    expect(res.stateOrUt).toContain('Maharashtra');
    expect(res.incorporationYear).toBe('1973');
    expect(res.companyType).toContain('PLC');
    expect(res.industryCode).toContain('17110');
    expect(res.industryCode.toLowerCase()).toContain('textile');
    expect(res.registrationNumber).toBe('019786');
    expect(res.referenceSampleName).toBe('Reliance Industries Limited');
    expect(res.errors).toHaveLength(0);
    expect(res.segments).toHaveLength(6);
  });

  it('decodes modern NIC-2008 private company CIN (FileSure India)', () => {
    const res = validateIdentifier('U62013MH2023PTC411571', 1, REF_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.listingStatus).toBe('Unlisted');
    expect(res.companyType).toContain('PTC');
    expect(res.industryCode).toContain('software support');
    expect(res.incorporationYear).toBe('2023');
    expect(res.warnings).toHaveLength(0);
  });

  it('accepts listed Central Government company (GOI) without conflict warning', () => {
    const res = validateIdentifier('L40101DL1975GOI007966', 1, REF_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.companyType).toContain('GOI');
    expect(res.warnings.some((w) => w.code === 'CIN_LISTING_TYPE_CONFLICT')).toBe(false);
  });

  it('decodes Section 8 (NPL) and One Person Company (OPC) CINs', () => {
    const npl = validateIdentifier('U85110MH2010NPL207270', 1, REF_YEAR);
    expect(npl.isValid).toBe(true);
    expect(npl.companyType).toContain('NPL');

    const opc = validateIdentifier('U72900AP2021OPC119532', 1, REF_YEAR);
    expect(opc.isValid).toBe(true);
    expect(opc.companyType).toContain('OPC');
  });

  it('accepts 19th-century historical CIN (1863) with warning, not error', () => {
    const res = validateIdentifier('L99999MH1863PLC000002', 1, REF_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.incorporationYear).toBe('1863');
    expect(res.warnings.some((w) => w.code === 'CIN_PRE_1900_YEAR')).toBe(true);
  });

  it('accepts lowercase and outer whitespace while preserving original input', () => {
    const raw = '  l22210mh1995plc084781\t';
    const res = validateIdentifier(raw, 1, REF_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.original).toBe(raw);
    expect(res.normalized).toBe('L22210MH1995PLC084781');
    expect(res.wasNormalized).toBe(true);
    expect(res.notes.some((n) => n.code === 'NORMALIZED_INPUT')).toBe(true);
  });
});

describe('CIN historical, boundary & incomplete-mapping policy', () => {
  it('treats historical MCA state codes OR, TG, UR as valid with warning', () => {
    for (const [code, replacement] of [
      ['OR', 'OD'],
      ['TG', 'TS'],
      ['UR', 'UT'],
    ] as const) {
      const res = validateIdentifier(`U40100${code}2015PTC011223`, 1, REF_YEAR);
      expect(res.isValid).toBe(true);
      const warn = res.warnings.find((w) => w.code === 'CIN_LEGACY_STATE_CODE');
      expect(warn).toBeDefined();
      expect(warn?.message).toContain(replacement);
    }
  });

  it('does NOT reject canonical Bihar BR and Chhattisgarh CG codes', () => {
    expect(validateIdentifier('U74140BR2020PTC012345', 1, REF_YEAR).isValid).toBe(true);
    expect(validateIdentifier('U01110CG2021PTC012345', 1, REF_YEAR).isValid).toBe(true);
  });

  it('flags GST-confused state codes BH, CT, UK, AD with specific explanation', () => {
    const bh = validateIdentifier('U74140BH2020PTC012345', 1, REF_YEAR);
    expect(bh.isValid).toBe(false);
    expect(bh.errors.some((e) => e.code === 'CIN_CONFUSED_GST_STATE_CODE' && e.message.includes('BR'))).toBe(true);

    const ct = validateIdentifier('U01110CT2020PTC012345', 1, REF_YEAR);
    expect(ct.isValid).toBe(false);
    expect(ct.errors.some((e) => e.code === 'CIN_CONFUSED_GST_STATE_CODE' && e.message.includes('CG'))).toBe(true);
  });

  it('does NOT reject an unmapped 5-digit numeric NIC code', () => {
    const res = validateIdentifier('U04999MH2020PTC123456', 1, REF_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.warnings.some((w) => w.code === 'CIN_UNMAPPED_NIC')).toBe(true);
  });

  it('does NOT reject uncertain rare company type code FLC (warns instead)', () => {
    const res = validateIdentifier('U65920MH2001FLC123456', 1, REF_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.warnings.some((w) => w.code === 'CIN_UNCERTAIN_COMPANY_TYPE')).toBe(true);
  });

  it('warns on cross-field contradictions: L+PTC, OPC pre-2014, TS pre-2014, LA pre-2019, 000000 serial', () => {
    expect(
      validateIdentifier('L62013MH2023PTC411571', 1, REF_YEAR).warnings.some(
        (w) => w.code === 'CIN_LISTING_TYPE_CONFLICT',
      ),
    ).toBe(true);

    expect(
      validateIdentifier('U72900AP2010OPC119532', 1, REF_YEAR).warnings.some(
        (w) => w.code === 'CIN_TYPE_BEFORE_INTRODUCTION',
      ),
    ).toBe(true);

    expect(
      validateIdentifier('U62013TS2012PTC123456', 1, REF_YEAR).warnings.some(
        (w) => w.code === 'CIN_STATE_YEAR_MISMATCH',
      ),
    ).toBe(true);

    expect(
      validateIdentifier('U62013LA2018PTC123456', 1, REF_YEAR).warnings.some(
        (w) => w.code === 'CIN_STATE_YEAR_MISMATCH',
      ),
    ).toBe(true);

    expect(
      validateIdentifier('U62013MH2023PTC000000', 1, REF_YEAR).warnings.some(
        (w) => w.code === 'CIN_ZERO_REGISTRATION_NO',
      ),
    ).toBe(true);
  });

  it('accepts boundary incorporation years 1850 and currentYear', () => {
    expect(validateIdentifier('L99999MH1850PLC000001', 1, REF_YEAR).isValid).toBe(true);
    expect(validateIdentifier(`U62013MH${REF_YEAR}PTC000001`, 1, REF_YEAR).isValid).toBe(true);
  });
});

describe('CIN negative cases & multiple simultaneous errors', () => {
  it('returns multiple precise errors for a 21-char CIN with every segment broken', () => {
    const res = validateIdentifier('X1234AZZ2099ZZZ12345A', 1, REF_YEAR);
    expect(res.isValid).toBe(false);
    const codes = new Set(res.errors.map((e) => e.code));
    expect(codes.has('CIN_INVALID_LISTING')).toBe(true);
    expect(codes.has('CIN_INVALID_INDUSTRY')).toBe(true);
    expect(codes.has('CIN_UNKNOWN_STATE')).toBe(true);
    expect(codes.has('CIN_FUTURE_YEAR')).toBe(true);
    expect(codes.has('CIN_UNRECOGNIZED_COMPANY_TYPE')).toBe(true);
    expect(codes.has('CIN_INVALID_REGISTRATION_NO')).toBe(true);
    expect(res.errors.length).toBeGreaterThanOrEqual(6);
  });

  it('rejects years before 1850 and non-numeric years', () => {
    expect(
      validateIdentifier('U62013MH1849PTC123456', 1, REF_YEAR).errors.some(
        (e) => e.code === 'CIN_YEAR_OUT_OF_RANGE',
      ),
    ).toBe(true);
    expect(
      validateIdentifier('U62013MH20XXPTC123456', 1, REF_YEAR).errors.some(
        (e) => e.code === 'CIN_INVALID_YEAR',
      ),
    ).toBe(true);
  });

  it('flags unsupported characters and incorrect length', () => {
    const withSym = validateIdentifier('U62013-MH2023PTC41157', 1, REF_YEAR);
    expect(withSym.isValid).toBe(false);
    expect(withSym.errors.some((e) => e.code === 'UNSUPPORTED_CHARACTERS')).toBe(true);

    const tooShort = validateIdentifier('U62013MH2023PTC', 1, REF_YEAR);
    expect(tooShort.isValid).toBe(false);
    expect(tooShort.errors.some((e) => e.code === 'CIN_INVALID_LENGTH')).toBe(true);

    const tooLong = validateIdentifier('U62013MH2023PTC41157199999', 1, REF_YEAR);
    expect(tooLong.isValid).toBe(false);
    expect(tooLong.errors.some((e) => e.code === 'CIN_INVALID_LENGTH')).toBe(true);
  });

  it('handles extremely long single input safely without throwing', () => {
    const huge = 'A'.repeat(2000);
    const res = validateIdentifier(huge, 1, REF_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.errors.some((e) => e.code === 'CIN_INVALID_LENGTH')).toBe(true);
    expect(res.segments[0]?.rawValue.length).toBeLessThanOrEqual(65);
  });

  it('suggests OCR substitution without silently mutating input', () => {
    const res = validateIdentifier('U62O13MH2023PTC411571', 1, REF_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.normalized).toBe('U62O13MH2023PTC411571');
    expect(res.suggestion).toBe('U62013MH2023PTC411571');
  });
});

describe('LLPIN validation & non-encoding rules', () => {
  it('validates canonical LLPIN and displays "Not encoded in LLPIN" for unavailable fields', () => {
    const res = validateIdentifier('  aac-4362 ', 1, REF_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.kind).toBe('LLPIN');
    expect(res.entityType).toBe('LLP');
    expect(res.normalized).toBe('AAC-4362');
    expect(res.listingStatus).toBe(NOT_ENCODED_LLPIN);
    expect(res.stateOrUt).toBe(NOT_ENCODED_LLPIN);
    expect(res.incorporationYear).toBe(NOT_ENCODED_LLPIN);
    expect(res.companyType).toBe(NOT_ENCODED_LLPIN);
    expect(res.industryCode).toBe(NOT_ENCODED_LLPIN);
    expect(res.registrationNumber).toBe('4362');
    expect(res.referenceSampleName).toBe('Price Waterhouse & Co Chartered Accountants LLP');
  });

  it('rejects missing hyphen without silently accepting it, offering a suggestion', () => {
    const res = validateIdentifier('AAA1234', 1, REF_YEAR);
    expect(res.isValid).toBe(false);
    expect(res.errors.some((e) => e.code === 'LLPIN_MISSING_SEPARATOR')).toBe(true);
    expect(res.normalized).toBe('AAA1234');
    expect(res.suggestion).toBe('AAA-1234');
  });

  it('rejects wrong separators including Unicode en-dash and underscore', () => {
    const enDash = validateIdentifier('AAA–1234', 1, REF_YEAR);
    expect(enDash.isValid).toBe(false);
    expect(enDash.errors.some((e) => e.code === 'LLPIN_INVALID_SEPARATOR')).toBe(true);

    const underscore = validateIdentifier('AAA_1234', 1, REF_YEAR);
    expect(underscore.isValid).toBe(false);
    expect(underscore.errors.some((e) => e.code === 'LLPIN_INVALID_SEPARATOR')).toBe(true);
  });

  it('rejects invalid LLPIN prefix and numeric suffix simultaneously', () => {
    const res = validateIdentifier('A1B-12X4', 1, REF_YEAR);
    expect(res.isValid).toBe(false);
    const codes = new Set(res.errors.map((e) => e.code));
    expect(codes.has('LLPIN_INVALID_PREFIX')).toBe(true);
    expect(codes.has('LLPIN_INVALID_SUFFIX')).toBe(true);
  });

  it('warns on 0000 LLPIN suffix without rejecting', () => {
    const res = validateIdentifier('AAA-0000', 1, REF_YEAR);
    expect(res.isValid).toBe(true);
    expect(res.warnings.some((w) => w.code === 'LLPIN_ZERO_SUFFIX')).toBe(true);
  });
});

describe('Exceptional & adjacent Indian identifiers', () => {
  it('recognizes FCRN, DIN, PAN, and GSTIN clearly', () => {
    expect(validateIdentifier('F04662', 1, REF_YEAR).kind).toBe('FCRN');
    expect(validateIdentifier('F04662', 1, REF_YEAR).entityType).toBe('Foreign Company');
    expect(validateIdentifier('00123456', 1, REF_YEAR).kind).toBe('DIN_HINT');
    expect(validateIdentifier('AAACR5055K', 1, REF_YEAR).kind).toBe('PAN_HINT');
    expect(validateIdentifier('27AAACR5055K1Z5', 1, REF_YEAR).kind).toBe('GSTIN_HINT');
  });

  it('handles empty and whitespace-only single inputs', () => {
    expect(validateIdentifier('', 1, REF_YEAR).isValid).toBe(false);
    expect(validateIdentifier('   \t  ', 1, REF_YEAR).isValid).toBe(false);
  });
});

describe('Batch processing, ordering, CRLF, duplicates & scale', () => {
  it('preserves input order, skips blank lines, handles CRLF and flags duplicates', () => {
    const input = 'L17110MH1973PLC019786\r\n\r\n  aac-4362 \r\n   \r\nl17110mh1973plc019786\nBAD';
    const batch = validateBatch(input, REF_YEAR);
    expect(batch.summary.total).toBe(4);
    expect(batch.summary.valid).toBe(3);
    expect(batch.summary.invalid).toBe(1);
    expect(batch.summary.companies).toBe(2);
    expect(batch.summary.llps).toBe(1);
    expect(batch.summary.duplicatesCount).toBe(1);
    expect(batch.summary.blankLinesSkipped).toBe(2);

    expect(batch.items.map((i) => i.lineNumber)).toEqual([1, 3, 5, 6]);
    expect(batch.items[2]?.isDuplicate).toBe(true);
    expect(batch.items[2]?.duplicateOfLine).toBe(1);
  });

  it('counts live non-blank lines and duplicates accurately', () => {
    expect(countNonBlankLines('')).toEqual({ count: 0, duplicates: 0 });
    expect(countNonBlankLines('  \n\r\n  ')).toEqual({ count: 0, duplicates: 0 });
    expect(countNonBlankLines('AAC-4362\naac-4362\nL17110MH1973PLC019786')).toEqual({
      count: 3,
      duplicates: 1,
    });
  });

  it('processes 3,000 mixed identifiers quickly', () => {
    const lines: string[] = [];
    for (let i = 0; i < 3000; i += 1) {
      if (i % 3 === 0) lines.push(`U62013MH2023PTC${String(i).padStart(6, '0')}`);
      else if (i % 3 === 1) lines.push(`AAC-${String(i % 10000).padStart(4, '0')}`);
      else lines.push(`X1234AZZ2099ZZZ${String(i).padStart(6, '0')}`);
    }
    const started = performance.now();
    const batch = validateBatch(lines.join('\n'), REF_YEAR);
    const elapsedMs = performance.now() - started;
    expect(batch.summary.total).toBe(3000);
    expect(batch.summary.valid).toBe(2000);
    expect(batch.summary.invalid).toBe(1000);
    expect(elapsedMs).toBeLessThan(1500);
  });
});

describe('Filtering & CSV/TSV export security', () => {
  it('filters correctly by status, entity type, and search query', () => {
    const batch = validateBatch('L17110MH1973PLC019786\nAAC-4362\nINVALID', REF_YEAR);
    expect(filterResults(batch.items, 'valid', '')).toHaveLength(2);
    expect(filterResults(batch.items, 'invalid', '')).toHaveLength(1);
    expect(filterResults(batch.items, 'company', '')).toHaveLength(1);
    expect(filterResults(batch.items, 'llp', '')).toHaveLength(1);
    expect(filterResults(batch.items, 'all', 'maharashtra')).toHaveLength(1);
    expect(filterResults(batch.items, 'all', 'no-match-xyz')).toHaveLength(0);
  });

  it('neutralizes CSV formula injection payloads (CWE-1236)', () => {
    expect(sanitizeCsvCell('=CMD|"/C calc"!A0')).toBe('"\'=CMD|""/C calc""!A0"');
    expect(sanitizeCsvCell('+1+1')).toBe('"\'+1+1"');
    expect(sanitizeCsvCell('-2+3')).toBe('"\'-2+3"');
    expect(sanitizeCsvCell('@SUM(A1)')).toBe('"\'@SUM(A1)"');
    expect(sanitizeCsvCell('AAC-4362')).toBe('"AAC-4362"');
  });

  it.each(['=', '+', '-', '@', '＝', '\u200b='])('protects %s in both exports', (prefix) => {
    const formula = prefix + '1+2';
    const { items } = validateBatch(' \t' + formula, REF_YEAR);
    expect(resultsToCsv(items)).toContain('"\'' + ' \t' + formula + '","\'' + formula + '"');
    expect(resultsToTsv(items).split('\n')[1]?.split('\t').slice(0, 2))
      .toEqual(["'  " + formula, "'" + formula]);
  });

  it('exports RFC-4180 CSV and TSV including headers and non-encoded LLPIN labels', () => {
    const batch = validateBatch('AAC-4362\n=EVIL()', REF_YEAR);
    const csv = resultsToCsv(batch.items);
    expect(csv).toContain('"Original Identifier"');
    expect(csv).toContain(NOT_ENCODED_LLPIN);
    expect(csv).toContain('"\'=EVIL()"');

    const tsv = resultsToTsv(batch.items);
    expect(tsv.split('\n')).toHaveLength(3);
  });
});
